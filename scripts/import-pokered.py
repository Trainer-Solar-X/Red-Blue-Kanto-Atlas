"""Import selected Red/Blue graphics from a clean, pinned pret/pokered checkout."""

import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess

from PIL import Image

COMMIT = "1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7"
ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "public/assets/pokered"
LEADERS = {
    "brock": "Brock", "misty": "Misty", "lt.surge": "LtSurge", "erika": "Erika",
    "koga": "Koga", "sabrina": "Sabrina", "blaine": "Blaine", "giovanni": "Giovanni",
}
NAME_ALIASES = {
    "MountMoon": "mt-moon", "SSAnne": "ss-anne", "RocketHQ": "rocket-hideout",
}


def verify_checkout(source):
    def git(*args):
        return subprocess.check_output(["git", "-C", str(source), *args], text=True).strip()

    if source.is_relative_to(ROOT):
        raise ValueError("Use a temporary checkout outside the application.")
    if git("rev-parse", "HEAD") != COMMIT or git("status", "--porcelain", "--untracked-files=no"):
        raise ValueError(f"Use an unmodified checkout of {COMMIT}.")


def grayscale(source, path, expected_size=None):
    with Image.open(source / path) as image:
        if image.format != "PNG" or image.mode not in ("L", "1") or "transparency" in image.info:
            raise ValueError(f"Unexpected source format for {path}")
        gray = image.convert("L")
    if (expected_size and gray.size != expected_size) or set(gray.getdata()) - {0, 85, 170, 255}:
        raise ValueError(f"Unexpected dimensions or grayscale palette for {path}")
    return gray


def asset(source, destination, paths, conversion, image=None):
    target = DEST / destination
    target.parent.mkdir(parents=True, exist_ok=True)
    if image is None:
        image = grayscale(source, paths[0])
        shutil.copyfile(source / paths[0], target)
    else:
        image.save(target)
    return {
        "src": f"/assets/pokered/{destination}",
        "width": image.width,
        "height": image.height,
        "sourcePaths": paths,
        "conversion": conversion,
    }


def obj_sprite(image):
    # The Game Boy object's color index 0 is transparent. rgbgfx --colors dmg
    # encodes the lightest source shade (255) as index 0 for these grayscale PNGs.
    masked = image.convert("RGBA")
    masked.putalpha(image.point(lambda shade: 0 if shade == 255 else 255))
    return masked


def battle_pokemon(source):
    dex = (source / "constants/pokedex_constants.asm").read_text()
    ids = {name: int(number) for name, number in re.findall(r"const (DEX_\w+)\s*;\s*(\d+)", dex)}
    pictures = (source / "gfx/pics.asm").read_text() + "\n" + (source / "data/pokemon/mew.asm").read_text()
    pic_paths = dict(re.findall(r'(\w+)::\s+INCBIN "(gfx/pokemon/front/[^"]+)\.pic"', pictures))
    result = {}
    for stats in sorted((source / "data/pokemon/base_stats").glob("*.asm")):
        text = stats.read_text()
        symbol = re.search(r"\bdb (DEX_\w+)", text)[1]
        front = re.search(r"\bdw (\w+), \w+PicBack", text)[1]
        path = pic_paths[front] + ".png"
        number = ids[symbol]
        result[number] = asset(source, f"pokemon/{number:03}.png", [path], "Unmodified grayscale battle PNG")
    if set(result) != set(range(1, 152)):
        raise ValueError("Expected all 151 National Pokédex slots.")
    return result


def town_map(source):
    tile_path = "gfx/town_map/town_map.png"
    layout_path = "gfx/town_map/town_map.rle"
    palette_path = "data/sgb/sgb_palettes.asm"
    tilesheet = grayscale(source, tile_path, (32, 32))
    layout = (source / layout_path).read_bytes()
    tile_ids = [run >> 4 for run in layout[:-1] for _ in range(run & 15)]
    if layout[-1] != 0 or 0 in layout[:-1] or len(tile_ids) != 20 * 18:
        raise ValueError("Unexpected town map layout.")
    palette_file = (source / palette_path).read_text()
    colors = list(map(int, re.search(r"RGB ([\d, ]+) ; PAL_TOWNMAP", palette_file)[1].split(",")))
    if len(colors) != 12 or any(not 0 <= channel <= 31 for channel in colors):
        raise ValueError("Unexpected Super Game Boy town map palette.")
    palette = [round(channel * 255 / 31) for channel in colors]
    output = Image.new("P", (160, 144))
    output.putpalette(palette + [0] * (768 - len(palette)))
    indexed_tiles = tilesheet.point(lambda shade: (255 - shade) // 85)
    for i, tile in enumerate(tile_ids):
        x, y = (tile % 4) * 8, (tile // 4) * 8
        # Convert to indexed mode without quantizing or changing shade indices.
        indices = indexed_tiles.crop((x, y, x + 8, y + 8))
        indexed = Image.frombytes("P", indices.size, indices.tobytes())
        output.paste(indexed, ((i % 20) * 8, (i // 20) * 8))
    paths = [tile_path, layout_path, palette_path]
    original = asset(source, "town-map.png", paths,
                     "Original 8×8 tiles composed via RLE and rendered with the Super Game Boy town-map palette", output)
    themes = {
        "red": (0xf8eff0, 0xc59ba6, 0xdfbcc0, 0x482b34),
        "blue": (0xf1f8fb, 0x9bb9ce, 0xbcd6e2, 0x234253),
    }
    variants = {}
    for version, colors in themes.items():
        themed = output.copy()
        palette = [color >> shift & 255 for color in colors for shift in (16, 8, 0)]
        themed.putpalette(palette + [0] * (768 - len(palette)))
        variants[version] = asset(source, f"town-map-{version}.png", paths,
                                  f"Original Town Map tile indices with the atlas {version.title()} theme palette", themed)
    return original, variants


def town_points(source):
    entries = (source / "data/maps/town_map_entries.asm").read_text()
    points = {}
    entry_pattern = r"^\s*(?:outdoor_map\s+|indoor_map\s+\w+,\s*)(\d+),\s*(\d+),\s*(\w+)Name([^\n]*)$"
    for x, y, label, suffix in re.findall(entry_pattern, entries, re.MULTILINE):
        if "unused" in suffix:
            continue
        slug = NAME_ALIASES.get(label, re.sub(r"(?<=[a-z])(?=[A-Z0-9])", "-", label).lower())
        # Keep the outdoor or first named entry when multiple original interiors share a label.
        # The game positions the map origin two tiles right and one tile down.
        points.setdefault(slug, [int(x) * 8 + 20, int(y) * 8 + 12])
    return points


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkout", type=Path)
    source = parser.parse_args().checkout.resolve()
    verify_checkout(source)
    picture_labels = (source / "gfx/pics.asm").read_text()
    trainer_pointers = (source / "data/trainers/pic_pointers_money.asm").read_text()
    trainers = {}
    for file, label in LEADERS.items():
        path = f"gfx/trainers/{file}.png"
        original_link = rf'{label}Pic::\s+INCBIN "gfx/trainers/{re.escape(file)}\.pic"'
        if not re.search(original_link, picture_labels) or not re.search(rf"pic_money {label}Pic,", trainer_pointers):
            raise ValueError(f"Could not verify trainer class for {file}")
        grayscale(source, path, (56, 56))
        trainers[file.replace(".", "-")] = asset(source, f"trainers/{file}.png", [path], "Unmodified grayscale trainer portrait PNG")

    red_path = "gfx/sprites/red.png"
    red_frame = grayscale(source, red_path, (16, 96)).crop((0, 0, 16, 16))
    nest_path = "gfx/town_map/mon_nest_icon.png"
    ball_path = "gfx/battle/balls.png"
    ball = grayscale(source, ball_path, (32, 8)).crop((0, 0, 8, 8))
    badge_path = "gfx/trainer_card/badges.png"
    badge_sheet = grayscale(source, badge_path, (16, 256))
    # The trainer card draws the second 2×2 tile group in each face/badge pair.
    names = ("boulder", "cascade", "thunder", "rainbow", "soul", "marsh", "volcano", "earth")
    badges = {}
    for index, name in enumerate(names):
        top = index * 32 + 16
        badges[name] = asset(source, f"badges/{name}.png", [badge_path],
                             f"Original 16×16 grayscale badge at source rows {top}–{top + 15}",
                             badge_sheet.crop((0, top, 16, top + 16)))
    frame_path = "gfx/font/font_extra.png"
    glyphs = grayscale(source, frame_path, (128, 16))
    frame = Image.new("RGBA", (24, 24))
    # TextBoxBorder uses these glyphs for the four corners and repeatable edges.
    for index, tile in enumerate((0x79, 0x7A, 0x7B, 0x7C, None, 0x7C, 0x7D, 0x7A, 0x7E)):
        if tile is not None:
            left = (tile - 0x70) * 8
            frame.paste(obj_sprite(glyphs.crop((left, 8, left + 8, 16))), ((index % 3) * 8, (index // 3) * 8))
    original_map, map_themes = town_map(source)
    manifest = {
        "sourceCommit": COMMIT,
        "trainers": trainers,
        "badges": badges,
        "textFrame": asset(source, "text-frame.png", [frame_path, "home/text.asm", "constants/charmap.asm"],
                           "Original text-box glyphs assembled as a 24×24 nine-slice with transparent paper", frame),
        "pokemon": battle_pokemon(source),
        "townMap": original_map,
        "townMapThemes": map_themes,
        "redOverworld": asset(source, "red-overworld.png", [red_path],
                              "First 16×16 frame; OBJ color index 0 made transparent", obj_sprite(red_frame)),
        "nestIcon": asset(source, "nest-icon.png", [nest_path],
                          "Original 8×8 tile; OBJ color index 0 made transparent",
                          obj_sprite(grayscale(source, nest_path, (8, 8)))),
        "caughtBall": asset(source, "caught-ball.png", [ball_path],
                            "First 8×8 battle HUD Poké Ball tile; OBJ color index 0 made transparent",
                            obj_sprite(ball)),
        "townMapPoints": town_points(source),
        "townMapPointSource": "data/maps/town_map_entries.asm",
    }
    output = ROOT / "data/pokered-assets.generated.json"
    output.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
