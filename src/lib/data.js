import { getSupabaseAdmin } from "@/lib/supabase";
import { calcAverage, getCurrentPeriod } from "@/lib/utils";

export async function getTeamOverview(period = getCurrentPeriod()) {
  const supabase = getSupabaseAdmin();

  const [usersResult, reviewsResult] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, email, role, title")
      .eq("role", "employee")
      .order("name", { ascending: true }),
    supabase
      .from("reviews")
      .select("id, employee_id, period, output_quality, attendance, teamwork, comment, ai_tags, created_at")
      .order("period", { ascending: true }),
  ]);

  if (usersResult.error) {
    throw new Error(`Failed to load employees: ${usersResult.error.message}`);
  }
  if (reviewsResult.error) {
    throw new Error(`Failed to load reviews: ${reviewsResult.error.message}`);
  }

  const employees = usersResult.data ?? [];
  const reviewsByEmployee = new Map();

  for (const review of reviewsResult.data ?? []) {
    if (!reviewsByEmployee.has(review.employee_id)) {
      reviewsByEmployee.set(review.employee_id, []);
    }
    reviewsByEmployee.get(review.employee_id).push(review);
  }

  const members = employees.map((employee) => {
    const history = reviewsByEmployee.get(employee.id) ?? [];
    const latestReview = history.length > 0 ? history[history.length - 1] : null;
    const earliestReview = history.length > 0 ? history[0] : null;
    const currentReview = history.find((item) => item.period === period) ?? null;
    const latestAvg = calcAverage(latestReview);
    const earliestAvg = calcAverage(earliestReview);
    const trendDelta =
      latestAvg !== null && earliestAvg !== null && history.length > 1
        ? Number((latestAvg - earliestAvg).toFixed(1))
        : 0;
    const sparkline = history.slice(-6).map((item) => ({
      period: item.period,
      average: calcAverage(item),
    }));

    return {
      ...employee,
      reviewedThisMonth: Boolean(currentReview),
      reviewCount: history.length,
      latestPeriod: latestReview?.period ?? null,
      latestAverage: latestAvg,
      trendDelta,
      latestScores: latestReview
        ? {
            output_quality: latestReview.output_quality,
            attendance: latestReview.attendance,
            teamwork: latestReview.teamwork,
          }
        : null,
      sparkline,
    };
  });

  members.sort((a, b) => {
    if (a.reviewedThisMonth !== b.reviewedThisMonth) {
      return a.reviewedThisMonth ? 1 : -1;
    }
    return a.name.localeCompare(b.name);
  });

  const reviewedCount = members.reduce(
    (sum, member) => sum + (member.reviewedThisMonth ? 1 : 0),
    0
  );

  return {
    period,
    totalCount: members.length,
    reviewedCount,
    pendingCount: members.length - reviewedCount,
    members,
  };
}

export async function getEmployeeWithReviews(employeeId, period = getCurrentPeriod()) {
  const supabase = getSupabaseAdmin();

  const [employeeResult, reviewsResult] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, email, role, title")
      .eq("id", employeeId)
      .eq("role", "employee")
      .maybeSingle(),
    supabase
      .from("reviews")
      .select("id, employee_id, manager_id, period, output_quality, attendance, teamwork, comment, ai_tags, created_at")
      .eq("employee_id", employeeId)
      .order("period", { ascending: false }),
  ]);

  if (employeeResult.error) {
    throw new Error(`Failed to load employee: ${employeeResult.error.message}`);
  }
  if (!employeeResult.data) return null;
  if (reviewsResult.error) {
    throw new Error(`Failed to load reviews: ${reviewsResult.error.message}`);
  }

  const reviews = reviewsResult.data ?? [];
  const currentReview = reviews.find((review) => review.period === period) ?? null;

  return {
    period,
    employee: employeeResult.data,
    reviews,
    currentReview,
  };
}

export async function getEmployeeDashboard(employeeId) {
  const supabase = getSupabaseAdmin();

  const [reviewsResult, managersResult] = await Promise.all([
    supabase
      .from("reviews")
      .select("id, employee_id, manager_id, period, output_quality, attendance, teamwork, comment, ai_tags, created_at")
      .eq("employee_id", employeeId)
      .order("period", { ascending: false }),
    supabase
      .from("users")
      .select("id, name, title")
      .eq("role", "manager"),
  ]);

  if (reviewsResult.error) {
    throw new Error(`Failed to load employee reviews: ${reviewsResult.error.message}`);
  }
  if (managersResult.error) {
    throw new Error(`Failed to load managers: ${managersResult.error.message}`);
  }

  const managerMap = new Map(
    (managersResult.data ?? []).map((manager) => [manager.id, manager])
  );

  const reviews = (reviewsResult.data ?? []).map((review) => ({
    ...review,
    managerName: managerMap.get(review.manager_id)?.name ?? "Manager",
    managerTitle: managerMap.get(review.manager_id)?.title ?? null,
    average: calcAverage(review),
  }));

  return { reviews };
}
