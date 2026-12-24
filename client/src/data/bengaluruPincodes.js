// Real Bengaluru Pin Codes with neighborhood names & geographic coordinates

export const BENGALURU_PINCODES = {
  "560001": { area: "MG Road / Shivajinagar", zone: "Central", lat: 12.9762, lng: 77.6033 },
  "560002": { area: "KR Market / City Market", zone: "Central", lat: 12.9634, lng: 77.5775 },
  "560003": { area: "Malleswaram", zone: "North-West", lat: 13.0055, lng: 77.5692 },
  "560004": { area: "Basavanagudi", zone: "South", lat: 12.9406, lng: 77.5738 },
  "560005": { area: "Frazer Town", zone: "East", lat: 12.9968, lng: 77.6131 },
  "560008": { area: "Ulsoor / Halasuru", zone: "East", lat: 12.9817, lng: 77.6285 },
  "560010": { area: "Rajajinagar", zone: "West", lat: 12.9982, lng: 77.553 },
  "560011": { area: "Jayanagar 4th Block", zone: "South", lat: 12.9299, lng: 77.5848 },
  "560016": { area: "KR Puram", zone: "East", lat: 13.0072, lng: 77.6959 },
  "560017": { area: "HAL / Old Airport Rd", zone: "East", lat: 12.9592, lng: 77.6606 },
  "560020": { area: "Seshadripuram", zone: "Central", lat: 12.9912, lng: 77.5746 },
  "560021": { area: "Srirampuram / Rajajinagar", zone: "West", lat: 12.9918, lng: 77.5625 },
  "560024": { area: "Hebbal", zone: "North", lat: 13.0358, lng: 77.597 },
  "560025": { area: "Richmond Town", zone: "Central", lat: 12.9667, lng: 77.6085 },
  "560029": { area: "Dharmaram / Bannerghatta Rd", zone: "South", lat: 12.9345, lng: 77.6062 },
  "560034": { area: "Koramangala 4th Block", zone: "South-East", lat: 12.9352, lng: 77.6245 },
  "560037": { area: "Marathahalli", zone: "East", lat: 12.9591, lng: 77.6974 },
  "560038": { area: "Indiranagar", zone: "East", lat: 12.9784, lng: 77.6408 },
  "560040": { area: "Vijayanagar", zone: "West", lat: 12.9719, lng: 77.5327 },
  "560041": { area: "Jayanagar 9th Block", zone: "South", lat: 12.9177, lng: 77.5944 },
  "560043": { area: "Banaswadi / Kalyan Nagar", zone: "North-East", lat: 13.0149, lng: 77.6486 },
  "560048": { area: "Mahadevapura", zone: "East", lat: 12.9915, lng: 77.6873 },
  "560050": { area: "Banashankari 1st Stage", zone: "South-West", lat: 12.9389, lng: 77.5542 },
  "560055": { area: "Malleswaram West", zone: "North-West", lat: 13.0124, lng: 77.5554 },
  "560060": { area: "Kengeri Satellite Town", zone: "South-West", lat: 12.9077, lng: 77.4854 },
  "560064": { area: "Yelahanka New Town", zone: "North", lat: 13.1007, lng: 77.5963 },
  "560066": { area: "Whitefield", zone: "East", lat: 12.9698, lng: 77.75 },
  "560068": { area: "BTM Layout / Madiwala", zone: "South", lat: 12.9166, lng: 77.6101 },
  "560070": { area: "Banashankari 2nd Stage", zone: "South", lat: 12.9255, lng: 77.5468 },
  "560076": { area: "BTM 2nd Stage / Bilekahalli", zone: "South", lat: 12.9012, lng: 77.6033 },
  "560078": { area: "JP Nagar", zone: "South", lat: 12.9063, lng: 77.5857 },
  "560080": { area: "Sadashivanagar", zone: "North-West", lat: 13.0068, lng: 77.5813 },
  "560085": { area: "Banashankari 3rd Stage", zone: "South-West", lat: 12.9317, lng: 77.5396 },
  "560092": { area: "Sahakarnagar", zone: "North", lat: 13.0623, lng: 77.5871 },
  "560095": { area: "Koramangala 8th Block", zone: "South-East", lat: 12.9422, lng: 77.6215 },
  "560098": { area: "Rajarajeshwari Nagar", zone: "South-West", lat: 12.9149, lng: 77.5206 },
  "560100": { area: "Electronic City", zone: "South-East", lat: 12.8452, lng: 77.6602 },
  "560102": { area: "HSR Layout", zone: "South-East", lat: 12.9121, lng: 77.6446 },
};

export const QUICK_PINCODES = [
  { pin: "560098", label: "RR Nagar" },
  { pin: "560011", label: "Jayanagar" },
  { pin: "560038", label: "Indiranagar" },
  { pin: "560003", label: "Malleswaram" },
  { pin: "560034", label: "Koramangala" },
  { pin: "560066", label: "Whitefield" },
];

export const haversineDistanceKm = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

export const resolveBengaluruPincode = (rawPin) => {
  const clean = String(rawPin || "").replace(/\D/g, "").slice(0, 6);
  if (clean.length !== 6) return null;
  if (BENGALURU_PINCODES[clean]) {
    return { pin: clean, ...BENGALURU_PINCODES[clean], exact: true };
  }
  if (clean.startsWith("560")) {
    return {
      pin: clean,
      area: `Bengaluru Zone (${clean})`,
      zone: "Bengaluru",
      lat: 12.9716,
      lng: 77.5946,
      exact: false,
    };
  }
  return null;
};

// Estimated commute CO2 saved per 100 guests by choosing a nearby hall (< 6 km) vs 18 km cross-city trip
export const estimateCo2SavedKg = (distanceKm) => {
  if (distanceKm === null || distanceKm === undefined) return 0;
  const savedKm = Math.max(0, 18 - distanceKm);
  return Math.round(savedKm * 2.4);
};
