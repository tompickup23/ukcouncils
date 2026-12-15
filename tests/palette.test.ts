import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { cardPalette, cardPaletteTokens } from "../src/styles/palette";

describe("the share card palette", () => {
  it("matches the light root tokens in global.css value for value", () => {
    const css = readFileSync(join(resolve(import.meta.dirname, ".."), "src", "styles", "global.css"), "utf-8");
    // The kit's token block opens with the light theme rule, and the card reads its
    // values from there. The skin block below it redefines --ground as the desk band
    // for the page (U1), not for the card, which keeps the estate's one dark ground.
    const open = css.indexOf(':root, [data-theme="light"] {', css.indexOf("/* estate-tokens:start"));
    expect(open).toBeGreaterThan(-1);
    const root = css.slice(open, css.indexOf("\n}", open));
    for (const [key, token] of Object.entries(cardPaletteTokens)) {
      const match = new RegExp(`${token}:\\s*(#[0-9a-fA-F]{6})`).exec(root);
      expect(match?.[1]?.toLowerCase(), `${token}`).toBe(cardPalette[key as keyof typeof cardPalette]);
    }
  });
});
