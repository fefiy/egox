/**
 * Known places for the demo. The dashboard's location picker uses these so nobody has to type
 * coordinates by hand (picking a city fills region, lat and lng). Approximate city centres.
 */
export type KnownLocation = {
  id: string;
  city: string;
  region: string;
  lat: number;
  lng: number;
};

export const LOCATIONS: KnownLocation[] = [
  { id: "addis-ababa", city: "Addis Ababa", region: "Addis Ababa", lat: 9.0108, lng: 38.7613 },
  { id: "adama", city: "Adama", region: "Oromia", lat: 8.54, lng: 39.27 },
  { id: "arba-minch", city: "Arba Minch", region: "South Ethiopia", lat: 6.0333, lng: 37.55 },
  { id: "bahir-dar", city: "Bahir Dar", region: "Amhara", lat: 11.5742, lng: 37.3614 },
  { id: "dire-dawa", city: "Dire Dawa", region: "Dire Dawa", lat: 9.6009, lng: 41.8501 },
  { id: "gondar", city: "Gondar", region: "Amhara", lat: 12.603, lng: 37.4521 },
  { id: "hawassa", city: "Hawassa", region: "Sidama", lat: 7.0621, lng: 38.4764 },
  { id: "jimma", city: "Jimma", region: "Oromia", lat: 7.6738, lng: 36.8344 },
  { id: "mekelle", city: "Mekelle", region: "Tigray", lat: 13.4967, lng: 39.4753 },
  { id: "jijiga", city: "Jijiga", region: "Somali", lat: 9.35, lng: 42.8 },
];
