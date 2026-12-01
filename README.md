# Kanto Atlas

Kanto Atlas is an unofficial interactive field guide for the original international Pokémon Red and Blue. Explore the original town map and a detailed schematic, compare encounter tables, browse the original 151 species, and track each version independently in your browser.

## Run locally

Use Node.js 20.20 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Share a location using a URL such as `/?location=pewter-city&version=blue`.

## Verify and build

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Next.js writes the static export to `out/`. Serve that directory from the root of a static host. To preview the export locally, run `python3 -m http.server 8080 --directory out`. The site makes browser requests to `pokeapi.co` for data and uses PokéAPI sprite URLs as a fallback for missing local battle art. Progress belongs to the browser profile and site origin. JSON export and import can transfer it between origins.

## Architecture

- `app/` contains the Next.js App Router shell, URL state, and Tailwind-enabled styles.
- `components/` contains the SVG region map, location and gym panels, and accessible Pokémon and progress dialogs.
- `data/kanto.ts` holds normalized map coordinates, connections, landmarks, verified area IDs, original gym teams, and encounter coverage notes. `data/pokemon.ts` provides the 151-name search index.
- `lib/pokeapi.ts` caches successful requests, shares requests in flight, and groups exact-version encounter slots by area, method, and condition. `lib/use-resource.ts` ignores obsolete results after navigation.
- `lib/progress.ts` validates versioned JSON and keeps Red and Blue progress independent. The client persists updates in localStorage.

## Original Red and Blue graphics

The selected game artwork comes from [pret/pokered at commit `1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7`](https://github.com/pret/pokered/tree/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7). Checked-in assets under `public/assets/pokered/` include all 151 front battle sprites, eight gym portraits, a Red overworld frame, the nest and battle HUD Poké Ball icons, and the original Town Map. Original game artwork belongs to its respective rights holders. See [the local notice](public/assets/pokered/NOTICE.txt).

To regenerate the assets, use Git, Python 3.9+, and Pillow 11.3.0. From the application directory, run:

```sh
pokered_tmp="$(mktemp -d)"
git clone https://github.com/pret/pokered.git "$pokered_tmp/source"
git -C "$pokered_tmp/source" checkout --detach 1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7
python3 -m venv "$pokered_tmp/venv"
"$pokered_tmp/venv/bin/python" -m pip install Pillow==11.3.0
"$pokered_tmp/venv/bin/python" scripts/import-pokered.py "$pokered_tmp/source"
```

The importer reads the versioned PNG inputs to the upstream RGBDS and `pkmncompress` rules directly. It copies battle art byte for byte, preserving the opaque grayscale battle canvas. For the selected Game Boy object graphics, it applies index-0 transparency and keeps the native frame size. The Town Map is assembled from the upstream 8×8 tiles and RLE layout at 160×144, using the original Super Game Boy palette. No ROM, assembler, or compression step is needed. The application builds from the generated outputs alone.

To add an asset, locate the upstream file and its game graphics reference, confirm its palette, dimensions, and transparency behavior, and add a semantic entry in the importer. Add the corresponding field to `data/pokered-assets.ts` where needed. Rerun the importer and commit the updated PNGs and `data/pokered-assets.generated.json`. The manifest records each asset’s dimensions, source paths, conversion, and shared commit pin. When changing the pin, verify the output against the upstream layout and trainer and Pokémon picture tables.

The **Overview** uses the original town-map display coordinates. Some interiors share a position with their town, and the selected marker offers a choice of those locations. The **Schematic** view keeps the zoomable route connections and expanded geography. **Illustration** overlays interactive markers on the supplied Kanto artwork. Its markers use approximate positions for visible locations. Battle portraits use the original grayscale source images. The Overview applies the active Red or Blue atlas palette to the original Town Map tiles. The original Super Game Boy render is included with the source assets. See [asset provenance](data/SOURCES.md#game-graphics).

## Add a location

1. Add a stable ID, category, original description, landmarks, and position to `data/kanto.ts`. The coordinate helper accepts points in the map’s fixed 800 × 620 viewBox and stores normalized values.
2. Add connections to the local paths. If the marker needs a persistent label, add its ID and any label offset in `components/kanto-map.tsx`.
3. Match the location to the upstream CSV references in [data/SOURCES.md](data/SOURCES.md). Request `https://pokeapi.co/api/v2/location-area/<id>/`, verify the location and floor, and check exact `red` and `blue` encounter details. Compare ambiguous names with the original Red/Blue tables before assigning a display label.
4. Use `[]` for a verified location without wild encounters and `null` where encounter coverage is unknown. Record known missing methods or floors in `encounterGaps`, and record the evidence in the provenance file. Run the test suite and open a direct link to the new location.

## Coverage

The footer’s **Print guide** reference displays the 1998 guide cover and relevant printed page numbers for the selected location when available.

The atlas covers all eight gym cities, all 25 numbered routes, principal towns, and major dungeons. The original **Overview** is paired with a zoomable **Schematic** with simplified connections and approximate relative geography. Wild encounters use PokéAPI’s original Red and Blue rows, including stationary Pokémon where available. Trades, gifts, prizes, and glitches are outside the wild encounter list.

PokéAPI omits verified fishing data for Route 4, the Cerulean Gym interior, and Cerulean Cave 2F. These gaps are labeled in the affected panels. Slot chances are shown as provided by PokéAPI and depend on the listed method and conditions. The app does not add slots into species probabilities or estimate bite rates. Pokémon details include Generation I typing where available. Base stats are displayed only under the current PokéAPI label.

See [data/SOURCES.md](data/SOURCES.md) for source links, the Rock Tunnel mapping correction, and details on encounter coverage.
