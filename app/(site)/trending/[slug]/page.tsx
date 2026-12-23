import type { Metadata } from "next";
import { SectionPage, sectionMetadata, sectionParams } from "@/components/section-pages";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return sectionParams("trending");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return sectionMetadata("trending", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <SectionPage groupSlug="trending" slug={(await params).slug} />;
}
