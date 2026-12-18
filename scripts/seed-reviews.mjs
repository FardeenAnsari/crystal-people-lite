import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { transport: class NoopWebSocket {} },
});

const MANAGER_MEERA = "meera.iyer@crystal.demo";
const MANAGER_RAHUL = "rahul.khanna@crystal.demo";

// 20 employees x 6 months. 15 include Dec 2026 (current cycle); 5 hold June-Nov 2026 so Dec shows 15/20 reviewed and 5 pending.
const PLANS = {
  "aarav.sharma@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [3, 4, 3], tags: ["dock-accuracy", "shift-handover"], sentiment: "mixed", comment: "Dock counts stayed accurate through July heat spikes. Handover notes between morning and night shifts still missed trailer seal numbers twice, so we agreed on a quick checklist." },
      { period: "2026-08-01", s: [3, 4, 4], tags: ["checklist-adoption", "peer-support"], sentiment: "positive", comment: "Started filling seal numbers on every dispatch sheet and trained two seasonal loaders on pallet zoning. Put-away time in Bay 3 dropped slightly." },
      { period: "2026-09-01", s: [4, 4, 4], tags: ["temp-compliance", "initiative"], sentiment: "positive", comment: "Caught a thermostat drift in Chiller 2 before the morning audit and moved pharma pallets promptly. Calm coordination with maintenance kept zero product loss." },
      { period: "2026-10-01", s: [4, 5, 4], tags: ["reliability", "dispatch-speed"], sentiment: "positive", comment: "Zero late clock-ins during festival volume surge. Cleared the Monday backlog two hours ahead of schedule without cutting safety checks." },
      { period: "2026-11-01", s: [4, 5, 4], tags: ["mentoring", "process-improvement"], sentiment: "positive", comment: "Standardized the staging-lane board so drivers locate chilled crates faster. Newer associates asked for him during tricky multi-drop loads." },
      { period: "2026-12-01", s: [4, 5, 4], tags: ["peak-execution", "composure"], sentiment: "positive", comment: "Kept cold-room dispatch logs accurate through peak week and stayed calm when a reefer unit needed rescheduling." },
    ],
  },
  "diya.patel@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-06-01", s: [3, 4, 4], tags: ["reporting", "data-hygiene"], sentiment: "positive", comment: "Delivered weekly excursion reports on time. Had to redo two pivot tables after raw sensor timestamps arrived in mixed time zones." },
      { period: "2026-07-01", s: [4, 4, 4], tags: ["automation", "accuracy"], sentiment: "positive", comment: "Built a timestamp normalization step that cut Friday reporting prep in half. Stakeholders praised the clearer route-risk summary." },
      { period: "2026-08-01", s: [4, 5, 4], tags: ["root-cause", "dependable"], sentiment: "positive", comment: "Traced recurring door-open alerts on the Pune lane to faulty rubber gaskets rather than driver error. Perfect attendance all month." },
      { period: "2026-09-01", s: [4, 5, 5], tags: ["cross-team", "insightful"], sentiment: "positive", comment: "Partnered smoothly with fleet ops to redesign pre-cooling thresholds. Shared findings in plain language during the ops review." },
      { period: "2026-10-01", s: [5, 5, 4], tags: ["analytics-impact", "ownership"], sentiment: "positive", comment: "Monthly spoilage variance hit a yearly low after her lane alert dashboard went live. Keep pairing recommendations with estimated cost impact." },
      { period: "2026-11-01", s: [5, 5, 5], tags: ["leadership", "proactive"], sentiment: "positive", comment: "Walked two new coordinators through interpreting thermal logger graphs independently. Outstanding consistency across the quarter." },
    ],
  },
  "kabir.singh@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 4, 4], tags: ["fleet-scheduling", "driver-comms"], sentiment: "positive", comment: "Balanced 18 reefer runs daily with minimal idle fuel burn. Drivers appreciated clear dock slot texts during monsoon reroutes." },
      { period: "2026-08-01", s: [4, 2, 3], tags: ["attendance-dip", "late-arrivals"], sentiment: "negative", comment: "Arrived 25 to 40 minutes late on four Monday shifts, leaving morning dispatch coverage thin. Quality stayed solid once seated, but handover timing needs immediate correction." },
      { period: "2026-09-01", s: [3, 2, 3], tags: ["tardiness", "escalation-lag"], sentiment: "negative", comment: "Missed two early departures and logged a breakdown ticket late, delaying the backup truck by an hour. We set a 7:15 AM check-in reminder for October." },
      { period: "2026-10-01", s: [3, 3, 4], tags: ["recovery", "communication"], sentiment: "mixed", comment: "Attendance improved with only one late arrival, communicated the evening prior. Proactively covered for a sick peer during Saturday dispatch." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["consistency", "turnaround"], sentiment: "positive", comment: "On time every shift in November. Rebuilt route contingencies quickly when highway closures hit the Nashik corridor." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["dependable", "crisis-routing"], sentiment: "positive", comment: "Strong turnaround from August. Maintained 98 percent on-time dispatch across winter fog delays and kept drivers updated early." },
    ],
  },
  "ananya.das@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [5, 5, 4], tags: ["qa-rigor", "audit-ready"], sentiment: "positive", comment: "Zero missed defects across 420 inbound batch inspections. External cold-chain auditor noted her calibration binder as the cleanest on site." },
      { period: "2026-08-01", s: [4, 5, 5], tags: ["collaboration", "thoroughness"], sentiment: "positive", comment: "Balanced strict rejection calls with respectful coaching for loading staff. Helped revise the incoming produce moisture sheet." },
      { period: "2026-09-01", s: [5, 5, 5], tags: ["benchmark-quality", "coaching"], sentiment: "positive", comment: "Flagged a mislabeled dairy lot before it left receiving. Ran a 15-minute refresher that reduced packaging rejection disputes." },
      { period: "2026-10-01", s: [5, 4, 5], tags: ["consistency", "team-anchor"], sentiment: "positive", comment: "Took one planned day off and briefed her backup thoroughly beforehand. Quality checks stayed seamless through the holiday rush." },
      { period: "2026-11-01", s: [5, 5, 4], tags: ["zero-defect", "documentation"], sentiment: "positive", comment: "Closed out all corrective action reports ahead of deadline. Next step: start mentoring junior inspectors on sampling logic." },
      { period: "2026-12-01", s: [5, 5, 5], tags: ["role-model", "compliance"], sentiment: "positive", comment: "Consistently sets the bar for inspection accuracy and calm floor leadership. Ready for a wider cross-site audit shadow role." },
    ],
  },
  "vihaan.mehta@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 4, 3], tags: ["fast-dispatch", "tone-watch"], sentiment: "mixed", comment: "Cleared outbound orders rapidly under tight cutoffs. Two loaders mentioned rushed radio instructions felt sharp when lanes backed up." },
      { period: "2026-08-01", s: [4, 4, 2], tags: ["communication-gap", "team-friction"], sentiment: "negative", comment: "Dispatch accuracy remained strong, yet skipped the daily huddle twice and blamed receiving aloud for a manifest mismatch. Direct private feedback works much better." },
      { period: "2026-09-01", s: [3, 4, 2], tags: ["handover-friction", "defensiveness"], sentiment: "negative", comment: "Refused to pause dispatch briefly to verify a disputed temperature reading until escalated. Needs to slow down and confirm with QA before releasing loads." },
      { period: "2026-10-01", s: [4, 4, 3], tags: ["progress", "listening"], sentiment: "mixed", comment: "Attended every huddle and paused to double-check two flagged manifests with QA. Radio tone improved noticeably during peak Friday departures." },
      { period: "2026-11-01", s: [4, 4, 3], tags: ["steady-output", "coaching-open"], sentiment: "mixed", comment: "Hit 96 percent manifest accuracy. Still takes ownership for delays slowly in retro meetings, so we will practice sharing root causes openly." },
      { period: "2026-12-01", s: [4, 5, 4], tags: ["teamwork-lift", "reliable"], sentiment: "positive", comment: "Best collaborative month so far. Handed off dock bottlenecks cleanly to the night shift without blaming peers and logged zero attendance misses." },
    ],
  },
  "ishita.roy@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [3, 4, 4], tags: ["cycle-counts", "steady"], sentiment: "positive", comment: "Completed all weekly cycle counts with variance under 0.6 percent. Always willing to help reconcile urgent retail orders." },
      { period: "2026-08-01", s: [4, 4, 3], tags: ["inventory-control", "fifo"], sentiment: "positive", comment: "Caught three near-expiry vaccine cartons in Rack B and rotated FIFO labels early. Good eye for quiet mistakes." },
      { period: "2026-09-01", s: [3, 4, 4], tags: ["reliable", "erp-entry"], sentiment: "positive", comment: "Met daily SKU update targets. Double-check lot batch typos during busy Thursday receiving windows; two manual adjustments were needed." },
      { period: "2026-10-01", s: [4, 4, 4], tags: ["detail-oriented", "low-variance"], sentiment: "positive", comment: "Zero batch entry corrections this month. Helped streamline barcode scanning locations on the frozen mezzanine." },
      { period: "2026-11-01", s: [4, 5, 4], tags: ["punctual", "supportive"], sentiment: "positive", comment: "Filled in smoothly during stock-take week with perfect attendance. Accurate handovers made auditing much faster." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["consistent", "stock-accuracy"], sentiment: "positive", comment: "Maintained 99.4 percent inventory accuracy through year-end volume. Steady, low-drama execution every week." },
    ],
  },
  "arjun.nair@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 3, 4], tags: ["route-optimization", "flexibility"], sentiment: "positive", comment: "Shaved 8 percent off diesel cost by tightening secondary store loops. One late morning login after commuting disruption." },
      { period: "2026-08-01", s: [4, 4, 4], tags: ["fuel-savings", "responsive"], sentiment: "positive", comment: "Adjusted Surat and Vadodara routes quickly during flood warnings with zero missed temperature windows." },
      { period: "2026-09-01", s: [3, 4, 4], tags: ["route-slips", "helpful"], sentiment: "mixed", comment: "Two multi-stop routes stacked unloading windows too tightly, creating driver overtime. Good attitude during post-mortem and quick fix on buffer times." },
      { period: "2026-10-01", s: [4, 4, 4], tags: ["buffer-planning", "driver-feedback"], sentiment: "positive", comment: "Added realistic dock wait buffers into peak schedules. Driver overtime dropped 14 percent compared to September." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["consistent", "cost-focus"], sentiment: "positive", comment: "Solid planning on new cold-storage hub drop-offs. Keeps dispatch updated whenever traffic models shift." },
      { period: "2026-12-01", s: [4, 5, 4], tags: ["punctual", "smart-routing"], sentiment: "positive", comment: "No missed mornings and tightest route adherence of the year. Partnered well with customer support on updated ETAs." },
    ],
  },
  "saanvi.gupta@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [4, 4, 5], tags: ["client-care", "empathy"], sentiment: "positive", comment: "De-escalated a major grocery chain temperature claim calmly and documented the logger evidence clearly. Team relies on her phrasing." },
      { period: "2026-08-01", s: [4, 4, 4], tags: ["ticket-sla", "clarity"], sentiment: "positive", comment: "First-response SLA held at 97 percent. Consider closing routine billing inquiries with shorter template summaries." },
      { period: "2026-09-01", s: [4, 5, 5], tags: ["escalation-handling", "team-glue"], sentiment: "positive", comment: "Coordinated morning alerts with dispatch before clients even noticed delays. Strong bridge between operations and accounts." },
      { period: "2026-10-01", s: [5, 5, 5], tags: ["peak-comms", "ownership"], sentiment: "positive", comment: "Handled double ticket volume during festive week with zero overdue escalations and calm coaching for two newer reps." },
      { period: "2026-11-01", s: [4, 4, 5], tags: ["feedback-loop", "supportive"], sentiment: "positive", comment: "Compiled the top five recurring client complaints into a clean slide for ops, directly triggering packaging label updates." },
      { period: "2026-12-01", s: [5, 4, 5], tags: ["account-retention", "proactive"], sentiment: "positive", comment: "Retained a key pharma account after a carrier breakdown by sending hourly logger snapshots proactively. Great judgment." },
    ],
  },
  "reyansh.joshi@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-06-01", s: [4, 4, 4], tags: ["equipment-uptime", "reliable"], sentiment: "positive", comment: "Kept all six dock levelers and both blast freezers running cleanly through peak summer demand. On time for morning standby checks." },
      { period: "2026-07-01", s: [4, 4, 4], tags: ["diagnostics", "preventive-care"], sentiment: "positive", comment: "Completed all compressor preventive maintenance checks on schedule. Quick diagnosis on Bay 1 condenser noise saved a weekend outage." },
      { period: "2026-08-01", s: [4, 3, 4], tags: ["repairs", "late-updates"], sentiment: "mixed", comment: "Mechanical repairs stayed solid, though two work orders remained unmarked in the tracker after completion. One unplanned absence." },
      { period: "2026-09-01", s: [3, 3, 3], tags: ["backlog", "ticket-tracking"], sentiment: "mixed", comment: "Three non-urgent gasket replacements rolled past their SLA date. Parts ordering waited until Friday instead of flagging stock low on Tuesday." },
      { period: "2026-10-01", s: [3, 2, 3], tags: ["attendance-drop", "slow-follow-up"], sentiment: "negative", comment: "Missed two early call-ins and arrived late to a morning standby check. Preventive inspection checklist skipped voltage readings on Unit 4." },
      { period: "2026-11-01", s: [2, 2, 3], tags: ["needs-attention", "incomplete-logs"], sentiment: "negative", comment: "Cold-room fan alarm recurred three days after the first patch because the loose relay was not logged or replaced. Let us pair up on root-cause checks and reset expectations for attendance." },
    ],
  },
  "myra.kapoor@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [4, 5, 4], tags: ["gdp-compliance", "organized"], sentiment: "positive", comment: "Closed every temperature-mapping gap before the client audit. Calm, clear documentation kept sign-offs quick." },
      { period: "2026-08-01", s: [5, 5, 4], tags: ["audit-pass", "precision"], sentiment: "positive", comment: "Led the ISO cold-storage surveillance visit with zero major findings. Staff praised her practical prep checklist." },
      { period: "2026-09-01", s: [5, 5, 5], tags: ["policy-clarity", "training"], sentiment: "positive", comment: "Turned a dense regulatory update into a one-page dock poster everyone actually reads. Smooth cross-shift training rollout." },
      { period: "2026-10-01", s: [4, 5, 5], tags: ["dependable", "risk-mitigation"], sentiment: "positive", comment: "Caught an expired calibration certificate on a backup probe two weeks early. Perfect attendance continues." },
      { period: "2026-11-01", s: [5, 4, 4], tags: ["documentation", "high-trust"], sentiment: "positive", comment: "Standardized vendor compliance folders across three new carriers. Slight backlog in archiving old PDFs, otherwise spotless." },
      { period: "2026-12-01", s: [5, 5, 5], tags: ["audit-excellence", "leadership"], sentiment: "positive", comment: "Year-end regulatory review passed cleanly without a single overdue CAPA. Strong calm influence across the warehouse." },
    ],
  },
  "advait.verma@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [2, 3, 3], tags: ["onboarding", "speed-ramp"], sentiment: "mixed", comment: "Still getting comfortable with RF scanner workflows and pallet wrap tension. Two picking swaps caught at staging; willing to take coaching." },
      { period: "2026-08-01", s: [2, 4, 3], tags: ["attendance-solid", "accuracy-focus"], sentiment: "mixed", comment: "Punctuality improved nicely. Pick accuracy sits near 93 percent; target is 98 percent before taking solo freezer lanes." },
      { period: "2026-09-01", s: [3, 4, 4], tags: ["improvement", "team-player"], sentiment: "positive", comment: "Met standard pick rate in chilled bays with only one mis-label. Voluntarily stayed 20 minutes to finish dock sweep with his crew." },
      { period: "2026-10-01", s: [3, 4, 4], tags: ["steady-ramp", "coachable"], sentiment: "positive", comment: "Hit 97.5 percent pick accuracy during high volume. Comfortable operating the electric pallet jack safely in narrow aisles." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["freezer-ready", "growth"], sentiment: "positive", comment: "Cleared solo freezer bay certification cleanly. Zero picking errors across the final two weeks of November." },
      { period: "2026-12-01", s: [4, 5, 4], tags: ["most-improved", "dependable"], sentiment: "positive", comment: "Strong six-month climb from trainee to reliable anchor on morning picks. Zero absences and consistently clean staging lanes." },
    ],
  },
  "kiara.bose@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [4, 4, 3], tags: ["vendor-pricing", "negotiation"], sentiment: "positive", comment: "Secured better rates on insulated liners and dry ice supply. Could loop warehouse leads in earlier before changing box dimensions." },
      { period: "2026-08-01", s: [4, 4, 4], tags: ["stakeholder-sync", "cost-control"], sentiment: "positive", comment: "Shared sample cartons with floor supervisors prior to placing the bulk order, avoiding fit issues on automated taping." },
      { period: "2026-09-01", s: [3, 4, 4], tags: ["lead-time-slip", "recovery"], sentiment: "mixed", comment: "One backup tape supplier ran five days late, forcing a rush purchase. Quick communication with ops prevented any missed shipments." },
      { period: "2026-10-01", s: [4, 5, 4], tags: ["buffer-stock", "reliable"], sentiment: "positive", comment: "Added safety-stock triggers for fast-moving consumables ahead of Diwali. Zero stockouts during the surge." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["organized", "vendor-hygiene"], sentiment: "positive", comment: "Cleaned up three duplicate PO lines and tightened invoice turnaround with billing. Solid month." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["steady", "budget-discipline"], sentiment: "positive", comment: "Closed Q4 packaging spend 4 percent under forecast while keeping liner quality high." },
    ],
  },
  "ayaan.malhotra@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [5, 4, 4], tags: ["sensor-monitoring", "alert-speed"], sentiment: "positive", comment: "Responded to every red excursion alert within six minutes. Clear incident timeline made root-cause calls effortless." },
      { period: "2026-08-01", s: [5, 5, 4], tags: ["calibration", "precision"], sentiment: "positive", comment: "Re-mapped dead zones inside Reefer 12 and documented airflow fixes with maintenance. Perfect shift attendance." },
      { period: "2026-09-01", s: [4, 5, 4], tags: ["steady", "documentation"], sentiment: "positive", comment: "Reliable daily verification across 24 active dataloggers. One summary email missed attaching the CSV graph, quickly resent." },
      { period: "2026-10-01", s: [5, 5, 5], tags: ["mentoring", "proactive"], sentiment: "positive", comment: "Trained night-shift staff on reading probe drift early, cutting false alarm wake-ups in half." },
      { period: "2026-11-01", s: [5, 4, 4], tags: ["zero-spoilage", "rigor"], sentiment: "positive", comment: "Zero missed excursions across 310 monitored dispatches. Keep documenting seasonal humidity offsets for new hires." },
      { period: "2026-12-01", s: [5, 5, 5], tags: ["specialist-depth", "calm-ops"], sentiment: "positive", comment: "Flagged an early compressor droop at 3 AM before cargo crossed threshold. Consistent excellence all half-year." },
    ],
  },
  "navya.reddy@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-06-01", s: [3, 3, 4], tags: ["invoicing", "ramp-up"], sentiment: "mixed", comment: "Friendly collaboration with account reps. Still learning detention-fee clauses, which led to three revised invoices." },
      { period: "2026-07-01", s: [3, 4, 4], tags: ["billing-accuracy", "learning"], sentiment: "positive", comment: "Only one detention adjustment required this month. Attendance settled into a steady rhythm." },
      { period: "2026-08-01", s: [4, 4, 4], tags: ["turnaround", "organized"], sentiment: "positive", comment: "Cut month-end invoice dispatch time from four days to two. Clean supporting POD attachments." },
      { period: "2026-09-01", s: [4, 4, 4], tags: ["dispute-resolution", "responsive"], sentiment: "positive", comment: "Resolved five aging carrier queries promptly by reconciling signed dock sheets with dispatch." },
      { period: "2026-10-01", s: [4, 5, 4], tags: ["dependable", "peak-volume"], sentiment: "positive", comment: "Zero billing errors on top 10 accounts during festival surge. Perfect attendance in October." },
      { period: "2026-11-01", s: [4, 4, 5], tags: ["teamwork", "detail-oriented"], sentiment: "positive", comment: "Built a shared rate-card FAQ for support and ops that reduced repeated Slack questions noticeably." },
    ],
  },
  "dev.chatterjee@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 4, 4], tags: ["loading-speed", "safety"], sentiment: "positive", comment: "Hit dock turnaround targets with proper strap tension on stacked dairy pallets. Crew respects his brisk safety briefings." },
      { period: "2026-08-01", s: [4, 4, 4], tags: ["dock-discipline", "team-morale"], sentiment: "positive", comment: "Kept cold curtain flaps closed consistently during heavy rain loading. Smooth handover to evening team." },
      { period: "2026-09-01", s: [3, 3, 4], tags: ["dock-delays", "load-balance"], sentiment: "mixed", comment: "Two trucks needed pallet re-balancing after front-axle weight ran slightly high. Quick teamwork fixed both before departure." },
      { period: "2026-10-01", s: [4, 3, 4], tags: ["recovery", "heavy-volume"], sentiment: "positive", comment: "Managed record daily pallet counts without safety incidents. Two brief tardies tied to night bus changes; flag early if it persists." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["reliable", "weight-checks"], sentiment: "positive", comment: "Zero axle weight reworks all month after adding a quick visual check mid-load. Attendance back on track." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["steady-lead", "safety-first"], sentiment: "positive", comment: "Consistent dock flow and zero forklift near-misses during peak December dispatch." },
    ],
  },
  "tara.menon@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 4, 4], tags: ["vendor-followup", "clarity"], sentiment: "positive", comment: "Kept third-party reefer partners aligned on arrival slots. Clear confirmation emails reduced morning gate wait." },
      { period: "2026-08-01", s: [3, 4, 4], tags: ["sla-tracking", "helpful"], sentiment: "mixed", comment: "Partnered well with billing to resolve detention disputes. Late carrier scorecard went out two days past target." },
      { period: "2026-09-01", s: [4, 4, 4], tags: ["scorecards", "responsive"], sentiment: "positive", comment: "Published carrier KPI decks on the first Tuesday. Helped onboard two regional backup trucks ahead of peak." },
      { period: "2026-10-01", s: [4, 4, 5], tags: ["backup-capacity", "calm-comms"], sentiment: "positive", comment: "Filled three sudden truck cancellations inside 90 minutes without blowing lane budgets. Great vendor relationships." },
      { period: "2026-11-01", s: [4, 5, 4], tags: ["dependable", "on-time"], sentiment: "positive", comment: "Perfect attendance and tight contract renewal prep. Next focus: tighten SLA penalty tracking notes." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["consistent", "vendor-trust"], sentiment: "positive", comment: "Smooth year-end capacity planning with zero unstaffed peak routes." },
    ],
  },
  "rohan.bhatt@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-06-01", s: [4, 4, 3], tags: ["safety-audits", "thorough"], sentiment: "positive", comment: "PPE compliance rose across Bays 1–4 after his morning checks. Tone can feel rigid with veteran loaders; try asking what slows them down." },
      { period: "2026-07-01", s: [4, 4, 3], tags: ["hazard-fixes", "directness"], sentiment: "positive", comment: "Flagged slick condensation near Chiller 3 immediately and got anti-slip mats laid same afternoon." },
      { period: "2026-08-01", s: [4, 4, 3], tags: ["training", "incident-zero"], sentiment: "positive", comment: "Zero recordable injuries. Conducted forklift blind-spot demos cleanly; still working on two-way dialogue in safety huddles." },
      { period: "2026-09-01", s: [4, 5, 4], tags: ["listening", "safety-culture"], sentiment: "positive", comment: "Shifted to open Q&A huddles and collected three practical dock suggestions from drivers. Noticeable morale lift." },
      { period: "2026-10-01", s: [5, 5, 4], tags: ["audit-ready", "preventive"], sentiment: "positive", comment: "Ran an unannounced ammonia leak drill that finished two minutes faster than target. Solid written debrief." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["steady", "collaboration"], sentiment: "positive", comment: "Kept thermal glove replacements stocked ahead of cold wave. Collaborative partner with loading supervisors." },
    ],
  },
  "pari.saxena@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-07-01", s: [3, 4, 3], tags: ["data-entry", "speed"], sentiment: "mixed", comment: "Fast turnaround entering manifest logs. Five typos in temperature decimal fields required QA fixes before export." },
      { period: "2026-08-01", s: [3, 4, 4], tags: ["accuracy-focus", "coachable"], sentiment: "positive", comment: "Slowed down on decimal checks and dropped error count to two. Quietly helpful when colleagues cover peak lunches." },
      { period: "2026-09-01", s: [4, 4, 4], tags: ["clean-logs", "dependable"], sentiment: "positive", comment: "Zero decimal mismatches across 600+ logged manifests. Built a quick paste template for repeat supplier codes." },
      { period: "2026-10-01", s: [4, 5, 4], tags: ["punctual", "consistent"], sentiment: "positive", comment: "Kept data backlog at zero during peak week with perfect attendance." },
      { period: "2026-11-01", s: [4, 4, 4], tags: ["reliable", "attention-to-detail"], sentiment: "positive", comment: "Consistent accuracy and tidy archival naming. Good candidate to assist with weekly KPI sheet formatting." },
      { period: "2026-12-01", s: [4, 4, 4], tags: ["steady", "error-free"], sentiment: "positive", comment: "Clean, accurate entry work throughout December closing week with zero escalations." },
    ],
  },
  "yash.agarwal@crystal.demo": {
    manager: MANAGER_RAHUL,
    entries: [
      { period: "2026-07-01", s: [4, 4, 4], tags: ["last-mile", "customer-feedback"], sentiment: "positive", comment: "Strong coordination with city van drivers and 96 percent first-attempt cold delivery rate." },
      { period: "2026-08-01", s: [3, 4, 3], tags: ["missed-callbacks", "busy-routes"], sentiment: "mixed", comment: "Delivery success held at 94 percent, yet three store managers waited over two hours for ETA callbacks during afternoon rush." },
      { period: "2026-09-01", s: [3, 3, 3], tags: ["pod-delays", "stress-handling"], sentiment: "mixed", comment: "Signed POD photos uploaded late for six Friday runs. Let us block 15 minutes before sign-out to close open runs cleanly." },
      { period: "2026-10-01", s: [3, 3, 2], tags: ["handoff-gaps", "burnout-watch"], sentiment: "negative", comment: "Missed end-of-shift handoffs twice, leaving unresolved failed-delivery boxes for the morning desk. We adjusted his route cap slightly for November." },
      { period: "2026-11-01", s: [2, 3, 3], tags: ["needs-reset", "pod-backlog"], sentiment: "negative", comment: "Cold-box return tracking slipped on four routes even with the lighter load. Scheduled weekly 15-minute check-ins to clear blockers together." },
      { period: "2026-12-01", s: [3, 3, 3], tags: ["stabilizing", "pod-cleanup"], sentiment: "mixed", comment: "POD close-out timing stabilized during weekly check-ins. Still needs more consistent proactive ETA updates before 2 PM." },
    ],
  },
  "zoya.khan@crystal.demo": {
    manager: MANAGER_MEERA,
    entries: [
      { period: "2026-06-01", s: [3, 4, 4], tags: ["onboarding", "warmth"], sentiment: "positive", comment: "Smooth first onboarding cohort for seasonal loaders. Shift roster updates needed a couple of corrections after late swap requests." },
      { period: "2026-07-01", s: [4, 4, 4], tags: ["rostering", "responsive"], sentiment: "positive", comment: "Published monthly rosters five days earlier than usual. Supervisors appreciated clearer overtime visibility." },
      { period: "2026-08-01", s: [4, 4, 5], tags: ["culture", "employee-trust"], sentiment: "positive", comment: "Handled sensitive leave requests discreetly and quickly. New hires rated induction clarity highly." },
      { period: "2026-09-01", s: [4, 5, 5], tags: ["retention", "attendance-sync"], sentiment: "positive", comment: "Coordinated exit interviews with managers cleanly, surfacing commute issues that drove two shift-timing tweaks." },
      { period: "2026-10-01", s: [4, 4, 4], tags: ["hiring-sprint", "organized"], sentiment: "positive", comment: "Filled 6 temporary festival loader slots on time with zero paperwork delays." },
      { period: "2026-11-01", s: [5, 5, 5], tags: ["people-ops", "initiative"], sentiment: "positive", comment: "Rolled out the new cold-room safety refresher tracker cleanly across both shifts. Consistently proactive and calm." },
    ],
  },
};

async function run() {
  const { data: users, error: userErr } = await supabase
    .from("users")
    .select("id, email, role");

  if (userErr) throw new Error(`User fetch failed: ${userErr.message}`);

  const byEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const rows = [];

  for (const [email, plan] of Object.entries(PLANS)) {
    const employee = byEmail.get(email);
    const manager = byEmail.get(plan.manager);
    if (!employee || !manager) {
      throw new Error(`Missing user for plan: ${email} or ${plan.manager}`);
    }

    for (const entry of plan.entries) {
      rows.push({
        employee_id: employee.id,
        manager_id: manager.id,
        period: entry.period,
        output_quality: entry.s[0],
        attendance: entry.s[1],
        teamwork: entry.s[2],
        comment: entry.comment,
        ai_tags: { tags: entry.tags, sentiment: entry.sentiment },
      });
    }
  }

  const { error: upsertErr } = await supabase
    .from("reviews")
    .upsert(rows, { onConflict: "employee_id,period" });

  if (upsertErr) throw new Error(`Review upsert failed: ${upsertErr.message}`);

  const { count } = await supabase
    .from("reviews")
    .select("id", { count: "exact", head: true });

  console.log(`Seeded ${rows.length} reviews across ${Object.keys(PLANS).length} employees. Total reviews in DB: ${count}`);
}

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
