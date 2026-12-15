// Approximate centre points for the location names used in the catalogue,
// so a buyer's real position can be compared with where each product is sold from.
export const LOCATION_COORDS = {
  'Pretoria, Gauteng': [-25.7479, 28.2293],
  'Tshwane, Gauteng': [-25.7479, 28.2293],
  'Centurion, Gauteng': [-25.8603, 28.1894],
  'Soshanguve, Gauteng': [-25.5, 28.1],
  'Midrand, Gauteng': [-25.9992, 28.1263],
  Gauteng: [-26.2708, 28.1123],
  'Local areas': [-25.7479, 28.2293],
  'North West': [-26.6639, 25.2838],
  'Free State': [-28.4541, 26.7968],
  Mpumalanga: [-25.5653, 30.5279],
  Limpopo: [-23.4013, 29.4179],
  'KwaZulu-Natal': [-28.5305, 30.8958],
  'Northern Cape': [-29.0467, 21.8569],
  'Eastern Cape': [-32.2968, 26.4194],
  'Western Cape': [-33.2278, 21.8569],
  'Sandveld, Western Cape': [-32.5, 18.4],
}

export function haversineKm([lat1, lon1], [lat2, lon2]) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

// Name of the catalogue location closest to the given position.
export function nearestPlaceName(pos) {
  let best = null
  let bestKm = Infinity
  for (const [name, c] of Object.entries(LOCATION_COORDS)) {
    if (name === 'Local areas' || name === 'Tshwane, Gauteng') continue
    const km = haversineKm(pos, c)
    if (km < bestKm) { best = name; bestKm = km }
  }
  return best
}

export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) return reject({ code: 'unsupported' })
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.latitude, p.coords.longitude]),
      (err) => reject(err),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    )
  })
}
