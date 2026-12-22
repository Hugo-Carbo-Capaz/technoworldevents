/** Real lat/lng for Spanish cities in the techno/makina circuit. No geocoding API. */
export type LatLng = { lat: number; lng: number };

export const CITY_LAT_LNG: Record<string, LatLng> = {
  Madrid: { lat: 40.4168, lng: -3.7038 },
  Barcelona: { lat: 41.3874, lng: 2.1686 },
  Valencia: { lat: 39.4699, lng: -0.3763 },
  Sevilla: { lat: 37.3891, lng: -5.9845 },
  Bilbao: { lat: 43.263, lng: -2.935 },
  Zaragoza: { lat: 41.6488, lng: -0.8891 },
  Málaga: { lat: 36.7213, lng: -4.4214 },
  Malaga: { lat: 36.7213, lng: -4.4214 },
  Granada: { lat: 37.1773, lng: -3.5986 },
  Valladolid: { lat: 41.6523, lng: -4.7245 },
  Palma: { lat: 39.5696, lng: 2.6502 },
  "Las Palmas": { lat: 28.1235, lng: -15.4363 },
  "Las Palmas de Gran Canaria": { lat: 28.1235, lng: -15.4363 },
  "San Sebastián": { lat: 43.3183, lng: -1.9812 },
  Donostia: { lat: 43.3183, lng: -1.9812 },
  "A Coruña": { lat: 43.3623, lng: -8.4115 },
  Vigo: { lat: 42.2406, lng: -8.7207 },
  Alicante: { lat: 38.3452, lng: -0.481 },
  Murcia: { lat: 37.9922, lng: -1.1307 },
  Córdoba: { lat: 37.8882, lng: -4.7794 },
  Cordoba: { lat: 37.8882, lng: -4.7794 },
  Gijón: { lat: 43.5322, lng: -5.6611 },
  Gijon: { lat: 43.5322, lng: -5.6611 },
  Cádiz: { lat: 36.5271, lng: -6.2886 },
  Cadiz: { lat: 36.5271, lng: -6.2886 },
  Logroño: { lat: 42.4627, lng: -2.4449 },
  Logrono: { lat: 42.4627, lng: -2.4449 },
  Pamplona: { lat: 42.8125, lng: -1.6458 },
  Santander: { lat: 43.4623, lng: -3.81 },
  Salamanca: { lat: 40.9701, lng: -5.6635 },
  Oviedo: { lat: 43.3619, lng: -5.8494 },
  "Castellón": { lat: 39.9864, lng: -0.0513 },
  Castellon: { lat: 39.9864, lng: -0.0513 },
};

/** Spain mainland + Balearics framing (Canaries shown if events exist). */
export const SPAIN_MAP_BOUNDS: [[number, number], [number, number]] = [
  [27.5, -18.5],
  [44.0, 4.5],
];

export function resolveCityLatLng(city: string): LatLng | null {
  if (CITY_LAT_LNG[city]) return CITY_LAT_LNG[city];
  const key = Object.keys(CITY_LAT_LNG).find(
    (k) => k.toLowerCase() === city.toLowerCase(),
  );
  return key ? CITY_LAT_LNG[key] : null;
}
