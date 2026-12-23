import type { Metadata } from "next";
import { SectionPage, sectionMetadata, sectionParams } from "@/components/section-pages";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return sectionParams("companies");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return sectionMetadata("companies", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <SectionPage groupSlug="companies" slug={(await params).slug} />;
}
