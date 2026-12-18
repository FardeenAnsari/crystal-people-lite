import { getSession } from "@/lib/auth";
import { getTeamOverview } from "@/lib/data";
import { getAvatarDataUri } from "@/components/yard-avatar";
import { getContainerPaint } from "@/lib/container-id";
import { TeamOverview } from "@/components/team-overview";

export const dynamic = "force-dynamic";

export default async function ManagerPage() {
  const [session, overview] = await Promise.all([getSession(), getTeamOverview()]);
  const enriched = {
    ...overview,
    members: overview.members.map((member) => ({
      ...member,
      avatarUri: getAvatarDataUri(member.id, getContainerPaint(member.id).bgHex),
    })),
  };

  return (
    <TeamOverview
      data={enriched}
      managerFirstName={session?.name?.split(" ")[0] ?? "Manager"}
    />
  );
}
