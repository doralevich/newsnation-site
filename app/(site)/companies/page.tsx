import { GroupPage, groupMetadata } from "@/components/section-pages";

export const metadata = groupMetadata("companies");

export default function Page() {
  return <GroupPage groupSlug="companies" />;
}
