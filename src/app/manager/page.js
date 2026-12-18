import { getTeamOverview } from "@/lib/data";
import { TeamOverview } from "@/components/team-overview";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  const overview = await getTeamOverview();
  return <TeamOverview data={overview} />;
}
