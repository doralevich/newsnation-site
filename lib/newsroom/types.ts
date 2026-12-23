// The shapes the newsroom steps pass to each other.

export type SourceKind = "official" | "press" | "commentary" | "research" | "signal";

export type ClusterItem = {
  headline: string;
  url: string;
  publishedAt: string;
  summary: string;
  source: string;
  tier: number;
  kind: SourceKind;
};

export type Cluster = { id: string; category: string | null; score: number | null; items: ClusterItem[] };

// One source as the writer sees it: where it came from and its text.
export type SourceText = { outlet: string; kind: SourceKind; title: string; url: string; text: string };

export type Fact = { statement: string; sourceUrl: string; supportingWords: string };

export type Draft = { headline: string; shortVersion: string; whatChanged: string; doesItMatter: string; whatToDo: string; photoSearch: string };

export type Check = { name: string; passed: boolean; reason: string };

export function newestAt(cluster: Cluster): number {
  return Math.max(...cluster.items.map((item) => Date.parse(item.publishedAt)));
}
