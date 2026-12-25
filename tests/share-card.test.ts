import { Resvg } from "@resvg/resvg-js";
import { describe, expect, it } from "vitest";
import { HUB_CARDS, renderOgCard } from "../src/lib/og";
import { councilPages } from "../src/lib/paths";
import { GET as hubCard } from "../src/pages/og/[card].png.ts";
import { GET as councilCard } from "../src/pages/og/councils/[slug].png.ts";
import { cardPalette } from "../src/styles/palette";

/**
 * The bottom row of a share card holds the site address, the source and the date.
 * A satori update on 3 November 2026 moved it below the image on every card, and
 * every check still passed, because none looked at a finished card. Pull requests
 * do not even build them (only deploy.yml sets BUILD_OG), so these tests call the
 * card routes themselves and read the PNG.
 */
const WIDTH = 1200;
const HEIGHT = 630;
/** The accent bar across the top, the one thing meant to touch the edges. */
const BAR = 8;

const colour = (hex: string) => Number.parseInt(hex.slice(1), 16);
const GROUND = colour(cardPalette.ground);
const ACCENT = colour(cardPalette.accentBright);
const MUTED = colour(cardPalette.groundMuted);

async function readCard(response: Response) {
  const png = Buffer.from(await response.arrayBuffer());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([WIDTH, HEIGHT]);
  const { pixels } = new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><image href="data:image/png;base64,${png.toString("base64")}" width="${WIDTH}" height="${HEIGHT}"/></svg>`,
    { font: { loadSystemFonts: false } },
  ).render();

  const card = { rule: 0, address: false, source: false, textAboveRule: 0, left: WIDTH, right: 0, bottom: 0 };
  for (let y = BAR; y < HEIGHT; y++) {
    let muted = 0;
    let inked = false;
    for (let x = 0; x < WIDTH; x++) {
      const pixel = pixels.readUIntBE((y * WIDTH + x) * 4, 3);
      if (pixel === GROUND) continue;
      inked = true;
      card.left = Math.min(card.left, x);
      card.right = Math.max(card.right, x);
      card.bottom = y;
      if (pixel === MUTED) muted++;
      if (card.rule && pixel === ACCENT && x < WIDTH / 2) card.address = true;
      if (card.rule && pixel === MUTED && x > WIDTH / 2) card.source = true;
    }
    // Only the rule above the bottom row runs the width of the text.
    if (muted > 1000) card.rule = y;
    else if (inked && !card.rule) card.textAboveRule = y;
  }
  return card;
}

async function expectBottomRow(response: Response) {
  const card = await readCard(response);
  expect(card.rule, "the bottom row is outside the image").toBeGreaterThan(0);
  expect(card.address, "no site address in the bottom row").toBe(true);
  expect(card.source, "no source in the bottom row").toBe(true);
  expect(card.rule - card.textAboveRule, "text runs into the bottom row").toBeGreaterThan(20);
  expect(Math.min(card.left, WIDTH - card.right, HEIGHT - card.bottom), "text is too near an edge").toBeGreaterThan(40);
}

// The first run on a cold machine took ten seconds in all, hence the longer limit.
describe("share cards", { timeout: 30_000 }, () => {
  it.each(HUB_CARDS)("shows the address and the source inside the %s card", async (card) => {
    await expectBottomRow(await hubCard({ params: { card } } as never));
  });

  it("shows them on the council card with the longest name", async () => {
    const [longest] = councilPages().sort((a, b) => b.tax.name.length - a.tax.name.length);
    await expectBottomRow(await councilCard({ props: { tax: longest.tax } } as never));
  });

  it("refuses a card whose source has no date", async () => {
    const card = { eyebrow: "", heading: "Exceptional Financial Support" };
    await expect(renderOgCard({ ...card, source: "" })).rejects.toThrow(/no source with a date/);
    await expect(renderOgCard({ ...card, source: "MHCLG guidance pages, null" })).rejects.toThrow(/no source with a date/);
  });
});
