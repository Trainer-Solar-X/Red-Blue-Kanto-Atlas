// The original Red/Blue map-song table assigns the same track to some locations.
const recordingBase = "https://fi.zophar.net/soundfiles/gameboy-gbs/pokemon-red/";
const tracks = [
  { title: "Pallet Town", file: "04%20Pallet%20Town%27s%20Theme.mp3", locations: [
    "pallet-town",
  ] },
  { title: "Pewter City Theme", file: "07%20Pewter%20City%27s%20Theme.mp3", locations: [
    "pewter-city", "viridian-city", "saffron-city",
  ] },
  { title: "Cerulean City Theme", file: "08%20Cerulean%20City%27s%20Theme.mp3", locations: [
    "cerulean-city", "fuchsia-city",
  ] },
  { title: "Vermilion City", file: "11%20Vermilion%20City%27s%20Theme.mp3", locations: [
    "vermilion-city",
  ] },
  { title: "Celadon City", file: "09%20Celadon%20City%27s%20Theme.mp3", locations: [
    "celadon-city",
  ] },
  { title: "Cinnabar Island", file: "10%20Cinnabar%20Island%27s%20Theme.mp3", locations: [
    "cinnabar-island",
  ] },
  { title: "Lavender Town", file: "12%20Lavender%20Town%27s%20Theme.mp3", locations: [
    "lavender-town",
  ] },
  { title: "The Last Road", file: "21%20The%20Last%20Road.mp3", locations: [
    "indigo-plateau", "route-23",
  ] },
  { title: "Viridian Forest", file: "37%20Viridian%20Forest.mp3", locations: [
    "viridian-forest", "digletts-cave", "seafoam-islands",
  ] },
  { title: "Mt. Moon Cave", file: "38%20Mt.%20Moon%20Cave.mp3", locations: [
    "mt-moon", "rock-tunnel", "victory-road",
  ] },
  { title: "Pokémon Tower", file: "40%20Pokemon%20Tower.mp3", locations: [
    "pokemon-tower",
  ] },
  { title: "Team Rocket Hideout", file: "36%20Team%20Rocket%20Hideout.mp3", locations: [
    "power-plant", "cerulean-cave", "rocket-hideout",
  ] },
  { title: "Safari Zone / Evolution", file: "17%20Evolution.mp3", locations: [
    "safari-zone",
  ] },
  { title: "Pokémon Mansion", file: "39%20Pokemon%20Mansion.mp3", locations: [
    "pokemon-mansion",
  ] },
  { title: "Silph Co.", file: "41%20Sylph%20Company.mp3", locations: [
    "silph-co",
  ] },
  { title: "S.S. Anne", file: "13%20St.%20Anne.mp3", locations: [
    "ss-anne",
  ] },
  { title: "The Road to Viridian City", file: "18%20The%20Road%20to%20Viridian%20City%20~%20from%20Pallet.mp3", locations: [
    "underground-path", "route-1", "route-2",
  ] },
  { title: "The Road to Cerulean", file: "19%20The%20Road%20to%20Cerulean%20~%20from%20Mt.%20Moon.mp3", locations: [
    "route-3", "route-4", "route-5", "route-6", "route-7", "route-8",
    "route-9", "route-10", "route-16", "route-17", "route-18", "route-19",
    "route-20", "route-21", "route-22",
  ] },
  { title: "The Road to Lavender Town", file: "20%20The%20Road%20to%20Lavender%20Town%20~%20from%20Vermilion.mp3", locations: [
    "route-11", "route-12", "route-13", "route-14", "route-15",
  ] },
  { title: "To Bill’s Origin", file: "03%20To%20Bill%27s%20Origin%20~%20From%20Cerulean.mp3", locations: [
    "route-24", "route-25",
  ] },
];

export const locationTracks = new Map(tracks.flatMap(({ title, file, locations }) =>
  locations.map(id => [id, { title, src: recordingBase + file }] as const),
));
