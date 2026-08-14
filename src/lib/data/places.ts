import type { Place } from "@/lib/types";

/**
 * Danish towns used for listing locations and the postcode/radius filter.
 * Coordinates are approximate town centres — accurate enough for a radius
 * filter, and trivially replaceable by a real geocoding service.
 */
export const places: Place[] = [
  { city: "København K", region: "Hovedstaden", postalCode: "1050", lat: 55.6805, lng: 12.5825 },
  { city: "København N", region: "Hovedstaden", postalCode: "2200", lat: 55.6969, lng: 12.5497 },
  { city: "København S", region: "Hovedstaden", postalCode: "2300", lat: 55.6592, lng: 12.5983 },
  { city: "Frederiksberg", region: "Hovedstaden", postalCode: "2000", lat: 55.6786, lng: 12.5322 },
  { city: "Hellerup", region: "Hovedstaden", postalCode: "2900", lat: 55.7328, lng: 12.5722 },
  { city: "Lyngby", region: "Hovedstaden", postalCode: "2800", lat: 55.7704, lng: 12.5033 },
  { city: "Ballerup", region: "Hovedstaden", postalCode: "2750", lat: 55.7312, lng: 12.3644 },
  { city: "Roskilde", region: "Sjælland", postalCode: "4000", lat: 55.6415, lng: 12.0803 },
  { city: "Køge", region: "Sjælland", postalCode: "4600", lat: 55.4580, lng: 12.1821 },
  { city: "Helsingør", region: "Hovedstaden", postalCode: "3000", lat: 56.0361, lng: 12.6136 },
  { city: "Hillerød", region: "Hovedstaden", postalCode: "3400", lat: 55.9269, lng: 12.3086 },
  { city: "Næstved", region: "Sjælland", postalCode: "4700", lat: 55.2297, lng: 11.7609 },
  { city: "Slagelse", region: "Sjælland", postalCode: "4200", lat: 55.4028, lng: 11.3549 },
  { city: "Odense C", region: "Syddanmark", postalCode: "5000", lat: 55.3959, lng: 10.3883 },
  { city: "Svendborg", region: "Syddanmark", postalCode: "5700", lat: 55.0599, lng: 10.6076 },
  { city: "Middelfart", region: "Syddanmark", postalCode: "5500", lat: 55.5057, lng: 9.7327 },
  { city: "Kolding", region: "Syddanmark", postalCode: "6000", lat: 55.4904, lng: 9.4722 },
  { city: "Vejle", region: "Syddanmark", postalCode: "7100", lat: 55.7090, lng: 9.5357 },
  { city: "Esbjerg", region: "Syddanmark", postalCode: "6700", lat: 55.4765, lng: 8.4594 },
  { city: "Sønderborg", region: "Syddanmark", postalCode: "6400", lat: 54.9139, lng: 9.7919 },
  { city: "Aarhus C", region: "Midtjylland", postalCode: "8000", lat: 56.1567, lng: 10.2108 },
  { city: "Aarhus N", region: "Midtjylland", postalCode: "8200", lat: 56.1889, lng: 10.1889 },
  { city: "Risskov", region: "Midtjylland", postalCode: "8240", lat: 56.1889, lng: 10.2264 },
  { city: "Silkeborg", region: "Midtjylland", postalCode: "8600", lat: 56.1697, lng: 9.5451 },
  { city: "Horsens", region: "Midtjylland", postalCode: "8700", lat: 55.8607, lng: 9.8503 },
  { city: "Randers", region: "Midtjylland", postalCode: "8900", lat: 56.4607, lng: 10.0369 },
  { city: "Herning", region: "Midtjylland", postalCode: "7400", lat: 56.1362, lng: 8.9767 },
  { city: "Viborg", region: "Midtjylland", postalCode: "8800", lat: 56.4531, lng: 9.4021 },
  { city: "Holstebro", region: "Midtjylland", postalCode: "7500", lat: 56.3600, lng: 8.6161 },
  { city: "Aalborg", region: "Nordjylland", postalCode: "9000", lat: 57.0488, lng: 9.9217 },
  { city: "Hjørring", region: "Nordjylland", postalCode: "9800", lat: 57.4634, lng: 9.9829 },
  { city: "Frederikshavn", region: "Nordjylland", postalCode: "9900", lat: 57.4407, lng: 10.5364 },
];

/** Larger cities offered as one-tap shortcuts in the location picker. */
export const majorCities = [
  { label: "København", postalCode: "1050" },
  { label: "Aarhus", postalCode: "8000" },
  { label: "Odense", postalCode: "5000" },
  { label: "Aalborg", postalCode: "9000" },
  { label: "Esbjerg", postalCode: "6700" },
  { label: "Roskilde", postalCode: "4000" },
];

const byPostalCode = new Map(places.map((p) => [p.postalCode, p]));

export function findPlace(postalCode: string): Place | undefined {
  const exact = byPostalCode.get(postalCode.trim());
  if (exact) return exact;

  // Fall back to the numerically nearest known postcode so that any valid
  // Danish code resolves to a sensible region rather than nothing.
  const target = Number.parseInt(postalCode, 10);
  if (Number.isNaN(target)) return undefined;

  return places.reduce<Place | undefined>((best, place) => {
    const delta = Math.abs(Number.parseInt(place.postalCode, 10) - target);
    if (!best) return place;
    const bestDelta = Math.abs(Number.parseInt(best.postalCode, 10) - target);
    return delta < bestDelta ? place : best;
  }, undefined);
}

/** Great-circle distance in kilometres. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}

/** Nearest known place to a raw coordinate, for the "brug min position" flow. */
export function nearestPlace(coords: { lat: number; lng: number }): Place {
  return places.reduce((best, place) =>
    distanceKm(coords, place) < distanceKm(coords, best) ? place : best,
  );
}
