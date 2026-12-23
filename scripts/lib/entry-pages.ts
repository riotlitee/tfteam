import type { SetData } from "../../src/lib/data/schema";

interface EntryPage {
  /** The page's route, e.g. "items/TFT_Item_BlueBuff". */
  path: string;
  title: string;
  description: string;
  icon: string;
}

/**
 * The detail pages of a set's champions, traits and items. Descriptions leave stats out: Discord and others keep a
 * preview long after its numbers would be out of date.
 */
export function entryPages({ number, champions, traits, items }: SetData): EntryPage[] {
  const page = (kind: string, entry: { apiName: string; name: string; icon: string }, shows: string): EntryPage => ({
    path: `${kind}/${entry.apiName}`,
    title: `${entry.name} · TFTeam`,
    description: `${entry.name} in TFT Set ${number}: ${shows}, from ranked games.`,
    icon: entry.icon,
  });
  return [
    ...champions.map((entry) => page("champions", entry, "best items and builds, partners, traits and comps")),
    ...traits.map((entry) => page("traits", entry, "breakpoints, champions and comps")),
    ...items.map((entry) =>
      entry.kind === "component"
        ? { ...page("items", entry, ""), description: `${entry.name} in TFT Set ${number}: the items it builds into.` }
        : page("items", entry, "builds, champions that hold it, traits and comps"),
    ),
  ];
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** The app shell (`index.html`) with its title and link preview describing one page instead of the whole site. */
export function entryHtml(shell: string, page: EntryPage): string {
  // Fails the build if index.html no longer has a tag, rather than publishing previews of the wrong thing.
  const replace = (html: string, pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`Found no ${pattern} in index.html; update entryHtml()`);
    return html.replace(pattern, () => value);
  };
  const site = /<meta\s+property="og:url"\s+content="([^"]+)"/.exec(shell)?.[1];
  if (!site) throw new Error("Found no og:url in index.html; update entryHtml()");
  const meta = (attribute: "name" | "property", key: string, content: string) =>
    [
      new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*/?>`),
      `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`,
    ] as const;

  const tags = [
    [/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`],
    meta("name", "description", page.description),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    meta("property", "og:url", `${site}${page.path}`),
    meta("property", "og:image", page.icon),
    meta("property", "og:image:alt", page.title),
    // A small square beside the text: icons are too small for the site's wide image.
    meta("name", "twitter:card", "summary"),
  ] as const;
  const html = tags.reduce((current, [pattern, value]) => replace(current, pattern, value), shell);
  return html.replace(/\s*<meta\s+property="og:image:(width|height)"[^>]*>/g, "");
}
