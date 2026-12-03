/**
 * The states, emirates or provinces of the countries Pewe's people live in,
 * for a second dropdown once the country is picked. Any other country takes
 * the state typed in.
 */
import { statesOf } from "@/lib/places";

export const STATES: Record<string, string[]> = {
  India: [
    "Maharashtra", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
    "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
    "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
    "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
    "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
  ],
  "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"],
  "Saudi Arabia": [
    "Riyadh", "Makkah", "Madinah", "Eastern Province", "Qassim", "Asir", "Tabuk", "Hail", "Northern Borders", "Jazan",
    "Najran", "Al Bahah", "Al Jawf",
  ],
  Qatar: ["Doha", "Al Rayyan", "Al Wakrah", "Al Khor", "Umm Salal", "Al Daayen", "Al Shamal", "Al Shahaniya"],
  Oman: ["Muscat", "Dhofar", "Al Batinah North", "Al Batinah South", "Al Dakhiliyah", "Al Sharqiyah North", "Al Sharqiyah South", "Al Dhahirah", "Al Buraimi", "Al Wusta", "Musandam"],
  Kuwait: ["Al Asimah", "Hawalli", "Farwaniya", "Ahmadi", "Jahra", "Mubarak Al-Kabeer"],
  Bahrain: ["Capital", "Muharraq", "Northern", "Southern"],
  "United Kingdom": ["England", "Scotland", "Wales", "Northern Ireland"],
  "United States": [
    "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia",
    "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts",
    "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
    "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
    "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
    "Wisconsin", "Wyoming", "Washington, D.C.",
  ],
};

/**
 * Villages and towns offered in India: Pewe's own wadis first, then the
 * Konkan talukas and the Maharashtra towns the members' form offers. Anyone
 * from elsewhere picks "Other" and types it.
 */
export const KNOWN_PLACES: string[] = [
  "Pewe",
  "Amshet Bhoiwadi",
  "Rab Bhoiwadi",
  "Pere",
  "Pardalewadi",
  "Pangari",
  ...(statesOf("IN").find((r) => r.name === "Maharashtra")?.cities.filter((c) => c !== "Pewe") ?? []),
];

/** The village list fits when the person is in India and in Maharashtra, or has not said the state yet. */
export const placeListFits = (country: string, state: string) => country === "India" && (state === "" || state === "Maharashtra");

/** A state as typed or picked, checked against the list where there is one. */
export function normalState(country: string | null, raw: unknown): string | null {
  const s = String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!s) return null;
  const list = country ? STATES[country] : undefined;
  if (!list) return s;
  const hit = list.find((x) => x.toLowerCase() === s.toLowerCase());
  return hit ?? s;
}
