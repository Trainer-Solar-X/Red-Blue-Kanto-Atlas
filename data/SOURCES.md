# Kanto data provenance

## Original games

- All eight gym parties, in battle order, come from the international Red/Blue disassembly. Giovanni’s Viridian Gym party is distinct from the Rocket Hideout and Silph Co. parties. Koga’s repeated Koffing is intentional. [Trainer parties](https://github.com/pret/pokered/blob/master/data/trainers/parties.asm)
- Gym badge names and specialties follow the original city scripts and gym dialogue. Location descriptions and map artwork were written and drawn for the atlas. Connections follow the map headers and warps at schematic scale. [Original map headers](https://github.com/pret/pokered/tree/master/data/maps/headers) · [Original map scripts](https://github.com/pret/pokered/tree/master/scripts)
- Verified empty locations use the original random-encounter table and fishing logic. S.S. Anne is the ship interior. Its dock is a separate area listed under Vermilion. The Underground Path’s NPC trade belongs outside wild encounters. [Grass and water tables](https://github.com/pret/pokered/blob/master/data/wild/grass_water.asm) · [Fishing logic](https://github.com/pret/pokered/blob/master/engine/items/item_effects.asm)

## API mapping and scope

- The encounter mappings use numeric IDs matched against the upstream locations, areas, and encounter records for versions 1 and 2. All mapped numeric endpoints were checked for successful live responses. [API documentation](https://pokeapi.co/v2) · [Locations](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/locations.csv) · [Areas](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/location_areas.csv) · [Encounters](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/encounters.csv) · [Live Route 1 response](https://pokeapi.co/api/v2/location-area/295/)
- Rock Tunnel API IDs 293 and 328 are named B1F and B2F upstream. Their Red/Blue slot rows match the original 1F and B1F tables respectively, so the atlas uses the original floor names. [Original 1F table](https://github.com/pret/pokered/blob/master/data/wild/maps/RockTunnel1F.asm) · [Original B1F table](https://github.com/pret/pokered/blob/master/data/wild/maps/RockTunnelB1F.asm)
- The original Super Rod table includes Route 4, Cerulean Gym, and Cerulean Cave 2F. PokéAPI lacks exact Red/Blue fishing rows for these subareas. Cerulean City’s outdoor fishing rows still display. [Original Super Rod table](https://github.com/pret/pokered/blob/master/data/wild/super_rod.asm) · [Route 4 response](https://pokeapi.co/api/v2/location-area/298/) · [Cerulean Cave 2F response](https://pokeapi.co/api/v2/location-area/324/)
- PokéAPI's slot chances describe individual source rows. Stationary Pokémon can appear more than once at the same level because the original area contains multiple instances, as at the Power Plant. Areas, methods, conditions, and slots stay separate. [Encounter methods](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/encounter_methods.csv) · [Encounter slots](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/encounter_slots.csv)

## Pokémon

- The local index uses the English species names for National Pokédex IDs 1–151. Flavor text uses exact Red or Blue English species rows. Sprites use the Generation I Red/Blue front art when PokéAPI provides it. [Species names](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_species_names.csv) · [Sprite collection](https://github.com/PokeAPI/sprites)
- PokéAPI historical type snapshots apply through the generation named in each snapshot. The atlas uses the earliest snapshot if one exists and omits sets containing types introduced after Generation I. Clefairy’s Normal and Magnemite’s Electric typing can be checked against the original base data. Historical base stats are omitted. [Pokémon API documentation](https://pokeapi.co/v2) · [Clefairy original data](https://github.com/pret/pokered/blob/master/data/pokemon/base_stats/clefairy.asm) · [Magnemite original data](https://github.com/pret/pokered/blob/master/data/pokemon/base_stats/magnemite.asm)

## Print guide

The user-supplied scan of the *Pokémon Official Nintendo Player’s Guide* (Nintendo of America, 1998) provides supplementary references. The atlas uses printed page numbers. In this PDF, add two to the printed number to find the PDF page.

- Page 3 corroborates the region’s route connections. Pages 16–17 confirm Pallet Town’s landmarks and Route 1’s wild Pidgey and Rattata. Page 21 corroborates Brock’s Boulder Badge and his level 12 Geodude and level 14 Onix.
- Page 54 corroborates fishing in both Route 4 and Cerulean Gym. Cerulean Cave’s floor-level coverage is checked against the original Super Rod table.
- The Print guide dialog shows a small thumbnail from the supplied cover to identify the edition. Location artwork and the interactive schematic are original to the atlas.

## Game graphics

- The battle frames use the international front art in `gfx/pokemon/front`. National Dex mappings are derived from the original species base records and picture labels, including the separately wired Mew. The eight gym portraits are verified through the original trainer class picture table. [Pinned Pokémon graphics](https://github.com/pret/pokered/tree/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/gfx/pokemon) · [Pinned picture labels](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/gfx/pics.asm) · [Trainer class picture table](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/data/trainers/pic_pointers_money.asm)
- The Town Map uses the original 20×18 tile layout and Town Map palette. The conversion follows the original decoder’s high-nibble tile IDs and low-nibble run lengths. Marker centers are derived from the upstream location table, using a two-tile horizontal and one-tile vertical offset plus four pixels to center each point. Overlapping indoor and outdoor positions remain grouped. [Town map assets](https://github.com/pret/pokered/tree/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/gfx/town_map) · [Decoder and cursor coordinate logic](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/engine/items/town_map.asm) · [Location points](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/data/maps/town_map_entries.asm) · [Super Game Boy palettes](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/data/sgb/sgb_palettes.asm)
- The manifest lists the exact paths and conversions. The local notice credits the graphics rights holders and the source repository. [Manifest](pokered-assets.generated.json) · [Artwork notice](../public/assets/pokered/NOTICE.txt)

- The Illustration view displays the user-supplied `red-blue-illustration-map.webp` at its native aspect ratio.

- The Overworld view displays the supplied 7200 × 7200 composite by Christopher Chedeau, credited in the view. Location shortcuts are approximate positions measured against that image. [Original composite and project notes](https://blog.vjeux.com/2023/project/pokemon-red-blue-map.html)

## Pokémon cries

Pokémon entries play the existing PokéAPI legacy Ogg recording by National Pokédex number. These recordings are separate from the Game Boy sound engine in the requested `pokered-crysaudio` repository. [PokéAPI recordings](https://github.com/PokeAPI/cries) · [pokered-crysaudio](https://github.com/dannye/pokered-crysaudio)

## Location music

The location track mapping follows the original international Red/Blue `MapSongBanks` table. Tracks stream from Zophar’s Pokémon Red recording catalog. Locations that share a theme share one recording, including Fuchsia City and Cerulean City. The Safari Zone uses the same track as evolution in the original game. Route themes represent the normal map music before temporary overrides such as surfing or cycling. [Original map music table](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/data/maps/songs.asm) · [Soundtrack recordings](https://www.zophar.net/music/gameboy-gbs/pokemon-red)

The panel frame uses the original Red/Blue text-box corner and edge glyphs. The importer arranges them into a nine-slice frame so the corners retain their original dimensions as the panels resize. [Source glyphs](https://github.com/pret/pokered/blob/1982c0c7c5fee5ce28c6e3406cca1f4dc6b2b9c7/gfx/font/font_extra.png)

The main map window uses sections cropped from the English Pokémon Blue Super Game Boy frame in the supplied sprite sheet. The border colors and left portrait accents follow the active Red or Blue palette. [Super Game Boy frames catalog](https://www.spriters-resource.com/game_boy_gbc/pokemonredblue/)
