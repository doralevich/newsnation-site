import type { Story } from "@/lib/content/types";
import { StoryCard } from "./story-card";

export type FilterOption = { key: string; label: string };

// A filterable card grid built from radio buttons and CSS, so it works with
// JavaScript off. Each card lists its keys in data-keys.
export function FilterList({
  id,
  legend,
  options,
  stories,
  keysOf,
  level = "h3",
}: {
  id: string;
  legend: string;
  options: FilterOption[];
  stories: Story[];
  keysOf: (story: Story) => string[];
  level?: "h2" | "h3";
}) {
  const used = options.filter((o) => stories.some((s) => keysOf(s).includes(o.key)));
  const rules = used
    .map((o) => `#${id}:has(#${id}-${o.key}:checked) [data-keys]:not([data-keys~="${o.key}"]){display:none}`)
    .join("");
  return (
    <div id={id}>
      {used.length > 1 ? (
        <fieldset className="mb-6 min-w-0">
          <legend className="sr-only">{legend}</legend>
          <div className="scroll-row -mx-4 flex gap-2 px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
            <span className="relative">
              <input className="chip-input" type="radio" name={id} id={`${id}-all`} defaultChecked />
              <label className="chip label" htmlFor={`${id}-all`}>
                All
              </label>
            </span>
            {used.map((o) => (
              <span key={o.key} className="relative">
                <input className="chip-input" type="radio" name={id} id={`${id}-${o.key}`} />
                <label className="chip label" htmlFor={`${id}-${o.key}`}>
                  {o.label}
                </label>
              </span>
            ))}
          </div>
          <style dangerouslySetInnerHTML={{ __html: rules }} />
        </fieldset>
      ) : null}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stories.map((story) => (
          <li key={story.slug} data-keys={keysOf(story).join(" ")}>
            <StoryCard story={story} level={level} />
          </li>
        ))}
      </ul>
    </div>
  );
}
