import type { Metadata } from "next";
import { SectionPage, sectionMetadata, sectionParams } from "@/components/section-pages";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return sectionParams("ai-for");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return sectionMetadata("ai-for", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <SectionPage groupSlug="ai-for" slug={(await params).slug} />;
}
