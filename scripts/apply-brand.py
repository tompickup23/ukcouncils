"""Splice the Estate Kit's token block and skin block for this site into src/styles/global.css.

The block comes from the vendored kit (src/vendor/estate-kit, decision K1), file
generated/sites/ukcouncils.css, and replaces everything from `/* estate-tokens:start`
to `/* estate-tokens:end */`. The six @fontsource imports stay above the block (an
@import must come before every rule) and the site's alias rule stays below the skin
block, so a splice never touches them (kit HANDOVER_2026-11.md, "How a site adopts the
kit", step 2).

From U1 (December 2026) the site's skin block follows the token block: file
generated/skins/ukcouncils.css, everything from `/* estate-skin:start` to
`/* estate-skin:end */`, placed directly below `/* estate-tokens:end */`. The skin is
the kit's UK Councils record skin: the tinted paper, the neutrals and the desk band
(decision T6, 3 December 2026). It is added on the first run and replaced on every
later one. Before U1 the block was rendered from the clawd estate template; that route
is retired.

Refuses to write when:
  * scripts/brand-colours.json differs from tokens.json sites.ukcouncils in the kit;
  * an @import sits below the block start, or inside the kit's skin file;
  * the kit's site or skin file does not carry its markers;
  * a skin block sits anywhere but directly below `/* estate-tokens:end */`, or has
    lost its end marker;
  * any custom property name defined before the splice is missing after it (the
    `comm -23` check of the adoption method).

    python3 scripts/apply-brand.py           # splice and write
    python3 scripts/apply-brand.py --check   # exit 1 if the file is not current
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / 'src/vendor/estate-kit'
CSS = ROOT / 'src/styles/global.css'
START = '/* estate-tokens:start'
END = '/* estate-tokens:end */'
SKIN_START = '/* estate-skin:start'
SKIN_END = '/* estate-skin:end */'
NAME = re.compile(r'(--[a-z0-9-]+)\s*:')


def names(css: str) -> set[str]:
    return set(NAME.findall(css))


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--check', action='store_true', help='report only; exit 1 if a splice would change the file')
    args = parser.parse_args()

    brand = json.loads((ROOT / 'scripts/brand-colours.json').read_text())
    site = json.loads((KIT / 'tokens/tokens.json').read_text())['sites']['ukcouncils']
    drift = [k for k in brand if brand[k].lower() != str(site.get(k, '')).lower()]
    if drift:
        print(f'brand-colours.json differs from the kit tokens.json sites.ukcouncils for: {", ".join(drift)}', file=sys.stderr)
        return 1

    block = (KIT / 'generated/sites/ukcouncils.css').read_text().strip()
    if not block.startswith(START) or not block.endswith(END):
        print('the kit site file does not carry the estate-tokens markers', file=sys.stderr)
        return 1

    css = CSS.read_text()
    start = css.index(START)
    end = css.index(END) + len(END)
    if '@import' in css[start:]:
        print('an @import sits below the token block; move it above /* estate-tokens:start', file=sys.stderr)
        return 1
    skin = (KIT / 'generated/skins/ukcouncils.css').read_text().strip()
    if not skin.startswith(SKIN_START) or not skin.endswith(SKIN_END):
        print('the kit skin file does not carry the estate-skin markers', file=sys.stderr)
        return 1
    if '@import' in skin:
        print('the kit skin file holds an @import; it cannot sit below the token block', file=sys.stderr)
        return 1
    if SKIN_START in css[:end]:
        print('a skin block sits above /* estate-tokens:end */; move it directly below', file=sys.stderr)
        return 1
    rest = css[end:]
    if SKIN_START in rest:
        skin_start = rest.index(SKIN_START)
        if rest[:skin_start].strip():
            print('the skin block is not directly below /* estate-tokens:end */', file=sys.stderr)
            return 1
        if SKIN_END not in rest[skin_start:]:
            print('the skin block has no /* estate-skin:end */ marker', file=sys.stderr)
            return 1
        rest = rest[rest.index(SKIN_END, skin_start) + len(SKIN_END):]
    after = css[:start] + block + '\n\n' + skin + rest

    lost = sorted(names(css) - names(after))
    if lost:
        print('custom properties lost in the splice (comm -23): ' + ' '.join(lost), file=sys.stderr)
        print('add them to the site alias rule below /* estate-tokens:end */, or stop', file=sys.stderr)
        return 1

    if args.check:
        if after != css:
            print('src/styles/global.css does not hold the current kit token and skin blocks; run python3 scripts/apply-brand.py', file=sys.stderr)
            return 1
        print('UK Councils estate tokens and skin are current.')
        return 0

    CSS.write_text(after)
    print(f'Spliced the Estate Kit token block ({len(names(block))} names) and skin block ({len(names(skin))} names) into src/styles/global.css; no name lost.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
