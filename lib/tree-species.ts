/**
 * Common trees planted in Ethiopian restoration, agroforestry and urban projects, offered as
 * suggestions when tagging a tree. Common names are the local names used on the public pages.
 * Not exhaustive: the form also accepts any species typed in.
 */
export type TreeSpecies = { common: string; scientific: string; use: string };

export const TREE_SPECIES: TreeSpecies[] = [
  // Native, restoration
  { common: "Wanza", scientific: "Cordia africana", use: "Native · restoration, shade" },
  { common: "Kosso", scientific: "Hagenia abyssinica", use: "Native · highland restoration" },
  { common: "Tid", scientific: "Juniperus procera", use: "Native · highland forest" },
  { common: "Zigba", scientific: "Podocarpus falcatus", use: "Native · highland forest" },
  { common: "Girar", scientific: "Vachellia abyssinica", use: "Native · hillsides, soil" },
  { common: "Weyra", scientific: "Olea europaea subsp. cuspidata", use: "Native · wild olive, hillsides" },
  { common: "Tikur inchet", scientific: "Prunus africana", use: "Native · highland forest" },
  { common: "Bisana", scientific: "Croton macrostachyus", use: "Native · pioneer, riverbanks" },
  // Riparian / water
  { common: "Shola", scientific: "Ficus sycomorus", use: "Native · riverbanks, lakeshores" },
  { common: "Dokma", scientific: "Syzygium guineense", use: "Native · wet sites, riparian" },
  // Agroforestry / shade
  { common: "Sesa", scientific: "Albizia gummifera", use: "Native · coffee shade" },
  { common: "Birbira", scientific: "Millettia ferruginea", use: "Native · coffee shade, nitrogen" },
  { common: "Shiferaw", scientific: "Moringa stenopetala", use: "Native · food, drought-tolerant" },
  { common: "Coffee", scientific: "Coffea arabica", use: "Crop · under shade trees" },
  // Fruit and fast-growing
  { common: "Avocado", scientific: "Persea americana", use: "Fruit · farms, schools" },
  { common: "Mango", scientific: "Mangifera indica", use: "Fruit · lowlands" },
  { common: "Grevillea", scientific: "Grevillea robusta", use: "Introduced · shade, boundaries" },
  { common: "Neem", scientific: "Azadirachta indica", use: "Introduced · lowland towns" },
];
