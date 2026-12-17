// Browser location helpers (client side).
export type GeoAddress = { pincode: string; city: string; state: string; line: string; lat: number; lng: number };

export function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("Location is not supported on this device"));
    navigator.geolocation.getCurrentPosition(res, () => rej(new Error("Location permission denied")), { enableHighAccuracy: true, timeout: 10000 });
  });
}

/** Reverse-geocodes using OpenStreetMap Nominatim (free, no key). */
export async function locateMe(): Promise<GeoAddress> {
  const pos = await currentPosition();
  const { latitude: lat, longitude: lng } = pos.coords;
  const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`, { headers: { "Accept-Language": "en" } });
  if (!r.ok) throw new Error("Could not detect address");
  const d = await r.json();
  const a = d.address ?? {};
  return {
    pincode: (a.postcode ?? "").replace(/\s/g, ""),
    city: a.city || a.town || a.village || a.county || a.state_district || "",
    state: a.state || "",
    line: [a.house_number, a.road, a.neighbourhood || a.suburb].filter(Boolean).join(", "),
    lat, lng,
  };
}
