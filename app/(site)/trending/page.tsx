import { GroupPage, groupMetadata } from "@/components/section-pages";

export const metadata = groupMetadata("trending");

export default function Page() {
  return <GroupPage groupSlug="trending" />;
}
