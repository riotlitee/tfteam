import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { SetData } from "../../src/lib/data/schema";
import { entryHtml, entryPages } from "./entry-pages";

const shell = readFileSync("index.html", "utf8");
const set = {
  number: 19,
  champions: [{ apiName: "DA_KSante19", name: `K'Sante "$&" <1>`, icon: "https://icons/ksante.png" }],
  traits: [{ apiName: "DA_Bodyguard19", name: "Bodyguard", icon: "https://icons/bodyguard.png" }],
  items: [
    { apiName: "TFT_Item_BFSword", name: "B.F. Sword", icon: "https://icons/sword.png", kind: "component" },
    { apiName: "TFT_Item_BlueBuff", name: "Blue Buff", icon: "https://icons/buff.png", kind: "completed" },
  ],
} as unknown as SetData;

describe("entryPages", () => {
  it("has a page for every champion, trait and item", () => {
    expect(entryPages(set).map((page) => page.path)).toEqual([
      "champions/DA_KSante19",
      "traits/DA_Bodyguard19",
      "items/TFT_Item_BFSword",
      "items/TFT_Item_BlueBuff",
    ]);
  });

  it("doesn't promise stats for components, which have none", () => {
    expect(entryPages(set)[2]!.description).toBe("B.F. Sword in TFT Set 19: the items it builds into.");
  });
});

describe("entryHtml", () => {
  it("describes the entry in the title and link preview", () => {
    const html = entryHtml(shell, entryPages(set)[3]!);
    expect(html).toContain("<title>Blue Buff · TFTeam</title>");
    expect(html).toContain('<meta property="og:title" content="Blue Buff · TFTeam" />');
    expect(html).toContain('<meta property="og:image" content="https://icons/buff.png" />');
    expect(html).toContain('content="https://riotlitee.github.io/tfteam/items/TFT_Item_BlueBuff"');
    expect(html).not.toContain("og-image.png");
    expect(html).not.toContain("og:image:width");
    expect(html).toContain('<script type="module" src="/src/main.tsx">');
  });

  it("escapes names", () => {
    expect(entryHtml(shell, entryPages(set)[0]!)).toContain(
      "<title>K'Sante &quot;$&amp;&quot; &lt;1&gt; · TFTeam</title>",
    );
  });

  it("fails when index.html loses a tag", () => {
    expect(() => entryHtml(shell.replace("og:title", "og:name"), entryPages(set)[0]!)).toThrow("og:title");
  });
});
