import { getTeamOverview } from "@/lib/data";
import { getAvatarDataUri } from "@/components/yard-avatar";
import { getContainerPaint } from "@/lib/container-id";
import { TeamOverview } from "@/components/team-overview";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  const overview = await getTeamOverview();
  // Generate DiceBear SVG data URIs server-side so client bundle stays lean.
  const enriched = {
    ...overview,
    members: overview.members.map((member) => ({
      ...member,
      avatarUri: getAvatarDataUri(member.id, getContainerPaint(member.id).bgHex),
    })),
  };
  return <TeamOverview data={enriched} />;
}
