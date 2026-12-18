import { createHash } from "crypto";
import { GoogleGenAI, Type } from "@google/genai";

let cachedAi = null;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY in environment.");
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({ apiKey });
  }
  return cachedAi;
}

function getModelName() {
  const model = process.env.GEMINI_MODEL;
  if (!model) {
    throw new Error("Missing GEMINI_MODEL in environment.");
  }
  return model;
}

function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("AI request timed out.");
      err.status = 504;
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function generateStructuredJson({
  systemInstruction,
  contents,
  responseSchema,
  temperature = 0.2,
  timeoutMs = 20000,
}) {
  const ai = getGeminiClient();
  const model = getModelName();

  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            temperature,
            responseMimeType: "application/json",
            responseSchema,
          },
        }),
        timeoutMs
      );

      const text = response.text?.trim();
      if (!text) {
        throw new Error("Empty response from Gemini.");
      }

      return JSON.parse(text);
    } catch (err) {
      lastError = err;
      const status = err?.status ?? err?.code;
      if (attempt === 0 && (status === 503 || status === 500)) {
        await new Promise((resolve) => setTimeout(resolve, 900));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export function classifyAiError(err) {
  const status = err?.status ?? err?.code;
  if (status === 429) {
    return {
      httpStatus: 429,
      message: "AI suggestions are temporarily rate-limited. Try again in a moment.",
    };
  }
  if (status === 503 || status === 504) {
    return {
      httpStatus: 503,
      message: "AI is temporarily busy. Your data is safe — try again shortly.",
    };
  }
  return {
    httpStatus: 502,
    message: "Could not generate an AI suggestion right now. Try again.",
  };
}

export function computeInputHash(reviews) {
  const canonical = reviews.map((review) => ({
    period: review.period,
    o: review.output_quality,
    a: review.attendance,
    t: review.teamwork,
    c: review.comment,
  }));
  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex").slice(0, 32);
}

// Compute exact dimension statistics in code so Gemini only narrates real numbers.
export function computeDimensionTrends(reviewsNewestFirst) {
  const ordered = [...reviewsNewestFirst].reverse();
  if (ordered.length === 0) return null;

  const first = ordered[0];
  const latest = ordered[ordered.length - 1];
  const count = ordered.length;

  function statsFor(key) {
    const values = ordered.map((r) => Number(r[key]));
    const sum = values.reduce((acc, v) => acc + v, 0);
    return {
      start: first[key],
      latest: latest[key],
      delta: latest[key] - first[key],
      avg: Number((sum / count).toFixed(1)),
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }

  return {
    reviewCount: count,
    firstPeriod: first.period,
    latestPeriod: latest.period,
    output_quality: statsFor("output_quality"),
    attendance: statsFor("attendance"),
    teamwork: statsFor("teamwork"),
  };
}

const copilotSchema = {
  type: Type.OBJECT,
  properties: {
    draft: { type: Type.STRING },
    flags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          type: {
            type: Type.STRING,
            enum: ["vague", "personality", "mismatch", "other"],
          },
          quote: { type: Type.STRING },
          suggestion: { type: Type.STRING },
        },
        required: ["type", "quote", "suggestion"],
      },
    },
    scoreMismatch: { type: Type.BOOLEAN },
    mismatchNote: { type: Type.STRING },
  },
  required: ["draft", "flags", "scoreMismatch", "mismatchNote"],
};

export async function runReviewCopilot({ scores, notes, employeeName }) {
  const average = ((scores.output_quality + scores.attendance + scores.teamwork) / 3).toFixed(1);
  return generateStructuredJson({
    systemInstruction: [
      "You help cold-chain operations managers write fair, specific monthly performance feedback.",
      "Rules:",
      "- Keep the draft concise (2-4 plain sentences), grounded ONLY in the manager's notes and scores. Do not invent facts, incidents, or numbers not present in the notes.",
      "- Flag vague generalizations (e.g. 'always', 'never', 'bad attitude', 'sloppy', 'great job'), personality labels instead of observable behavior, and score-vs-comment mismatches.",
      "- Check mismatch: high scores (4-5) with negative text, or low scores (1-2) with glowing text, must set scoreMismatch=true with a short mismatchNote explaining the gap.",
      "- Use plain human language with no corporate filler or em dashes.",
      "- If notes are already clear and match the scores, keep flags empty and polish lightly without inflating claims.",
    ].join("\n"),
    contents: [
      `Employee: ${employeeName || "Team member"}`,
      `Scores (1 Needs improvement, 2 Below expectations, 3 Meets expectations, 4 Exceeds, 5 Outstanding):`,
      `- Output quality: ${scores.output_quality}/5`,
      `- Attendance: ${scores.attendance}/5`,
      `- Teamwork: ${scores.teamwork}/5`,
      `- Average: ${average}/5`,
      `Manager's rough notes:\n${notes}`,
    ].join("\n"),
    responseSchema: copilotSchema,
    temperature: 0.2,
  });
}

const briefSchema = {
  type: Type.OBJECT,
  properties: {
    lines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          text: { type: Type.STRING },
        },
        required: ["label", "text"],
      },
    },
  },
  required: ["lines"],
};

export async function runPreReviewBrief({ employeeName, reviewsNewestFirst, stats }) {
  const lastThree = reviewsNewestFirst.slice(0, 6).map((r) => (
    `${r.period} | Output ${r.output_quality}, Attendance ${r.attendance}, Teamwork ${r.teamwork} | "${r.comment}"`
  ));

  return generateStructuredJson({
    systemInstruction: [
      "You write a short 4-line pre-review brief for a cold-chain operations manager preparing a monthly check-in.",
      "Rules:",
      "- Return exactly 4 items in lines with labels: 'Trend summary', 'Strongest area', 'Recurring themes', 'Last month note'.",
      "- Every number you mention must match the pre-computed stats exactly. Never invent dates, metrics, or incidents.",
      "- Keep each line to one crisp sentence (under 24 words), active voice, no em dashes, no filler.",
    ].join("\n"),
    contents: [
      `Employee: ${employeeName}`,
      `Computed stats: ${JSON.stringify(stats)}`,
      `Reviews (newest first):\n${lastThree.join("\n")}`,
    ].join("\n"),
    responseSchema: briefSchema,
    temperature: 0.3,
  });
}

const growthSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    nextMonthActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ["summary", "strengths", "nextMonthActions"],
};

export async function runGrowthSummary({ employeeName, reviewsNewestFirst, stats }) {
  const history = reviewsNewestFirst.slice(0, 6).map((r) => (
    `${r.period} | Output ${r.output_quality}, Attendance ${r.attendance}, Teamwork ${r.teamwork} | "${r.comment}"`
  ));

  return generateStructuredJson({
    systemInstruction: [
      "You write a warm, plain-language monthly growth summary directly to an employee, based ONLY on their real check-in reviews.",
      "Rules:",
      "- Speak directly to the employee using 'you'. Friendly, grounded, never sycophantic.",
      "- summary: 1-2 short sentences reflecting their real trend using exact numbers from stats. Always write scores out of 5 (e.g. '4 out of 5' or '4/5'), never out of 4.",
      "- strengths: 2-3 specific strengths supported by their review comments.",
      "- nextMonthActions: 2-3 concrete, practical steps for next month tied to actual themes or lower dimensions in their reviews.",
      "- Never invent facts, awards, or projects not in the reviews. No em dashes.",
    ].join("\n"),
    contents: [
      `Employee first name: ${employeeName.split(" ")[0]}`,
      `Computed stats: ${JSON.stringify(stats)}`,
      `Reviews (newest first):\n${history.join("\n")}`,
    ].join("\n"),
    responseSchema: growthSchema,
    temperature: 0.3,
  });
}

const tagSchema = {
  type: Type.OBJECT,
  properties: {
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    sentiment: {
      type: Type.STRING,
      enum: ["positive", "mixed", "negative"],
    },
  },
  required: ["tags", "sentiment"],
};

export async function runAutoTag({ scores, comment }) {
  const result = await generateStructuredJson({
    systemInstruction: [
      "Extract up to 4 short lowercase hyphenated theme tags (1-2 words each, e.g. 'shift-handover', 'temp-compliance') and overall sentiment from this monthly performance review.",
      "sentiment must be 'positive', 'mixed', or 'negative' based on both scores and comment tone.",
      "Base tags only on the review text. Return no extra commentary.",
    ].join("\n"),
    contents: [
      `Scores: Output ${scores.output_quality}/5, Attendance ${scores.attendance}/5, Teamwork ${scores.teamwork}/5`,
      `Comment: ${comment}`,
    ].join("\n"),
    responseSchema: tagSchema,
    temperature: 0.1,
    timeoutMs: 9000,
  });

  const cleanTags = Array.isArray(result.tags)
    ? result.tags
        .map((t) => String(t).trim().toLowerCase().replace(/[^a-z0-9-\s]/g, "").replace(/\s+/g, "-"))
        .filter(Boolean)
        .slice(0, 4)
    : [];

  const sentiment = ["positive", "mixed", "negative"].includes(result.sentiment)
    ? result.sentiment
    : "mixed";

  return { tags: cleanTags, sentiment };
}
