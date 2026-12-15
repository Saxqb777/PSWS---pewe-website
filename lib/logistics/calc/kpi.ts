import { CONTAINERS, CONTAINER_PICK, err, n, s, type Calc, type Row } from "./types";

/** Measures: on time in full, how full the container is, how busy the fleet is, and what a truck costs to run. */

export const KPI: Calc[] = [
  {
    slug: "otif",
    nums: [44],
    group: "kpi",
    title: "OTIF (on time in full)",
    line: "The share of deliveries that arrived on time and complete.",
    fields: [
      { k: "total", label: "Deliveries", kind: "int", ex: 200 },
      { k: "otif", label: "Delivered on time and in full", kind: "int", ex: 184 },
      { k: "ontime", label: "On time", kind: "int", ex: 190, optional: true },
      { k: "infull", label: "In full", kind: "int", ex: 192, optional: true },
    ],
    run: (v) => {
      const total = n(v, "total");
      const otif = n(v, "otif");
      const ontime = n(v, "ontime");
      const infull = n(v, "infull");
      if (!total) return err("Deliveries must be more than 0.");
      if (otif > total || ontime > total || infull > total) return err("No count can be more than the number of deliveries.");
      if (ontime && otif > ontime) return err("Deliveries on time and in full can't be more than deliveries on time.");
      if (infull && otif > infull) return err("Deliveries on time and in full can't be more than deliveries in full.");
      const rows: Row[] = [{ label: "OTIF", value: (otif / total) * 100, unit: "%", main: true }];
      if (ontime) rows.push({ label: "On time", value: (ontime / total) * 100, unit: "%" });
      if (infull) rows.push({ label: "In full", value: (infull / total) * 100, unit: "%" });
      return rows;
    },
    how: [
      "OTIF = deliveries on time and in full ÷ all deliveries × 100",
      "On time = deliveries on time ÷ all deliveries × 100",
      "In full = deliveries in full ÷ all deliveries × 100",
    ],
    example: "200 deliveries, 184 on time and in full, 190 on time, 192 in full: OTIF 92%, on time 95%, in full 96%.",
    check: [["OTIF", 92], ["On time", 95], ["In full", 96]],
    know: [
      "Agree what on time means (the day, the slot, the hour) and what in full means (lines, units or value) before you measure.",
      "A delivery counts for OTIF only if it was both on time and in full.",
    ],
    topics: [44, 61],
  },
  {
    slug: "container-utilization",
    nums: [46],
    group: "kpi",
    title: "Container fill",
    line: "How much of a container's volume and payload your cargo uses.",
    fields: [
      { k: "c", label: "Container", kind: "pick", ex: "40hc", pick: CONTAINER_PICK },
      { k: "m3", label: "Cargo volume", unit: "m³", ex: 60 },
      { k: "kg", label: "Cargo weight", unit: "kg", ex: 12000 },
    ],
    run: (v) => {
      const c = CONTAINERS[s(v, "c")];
      if (!c) return err("Choose a container.");
      if (!n(v, "m3") && !n(v, "kg")) return err("Enter the cargo volume and weight.");
      const vol = (n(v, "m3") / c.m3) * 100;
      const wt = (n(v, "kg") / c.kg) * 100;
      const note = Math.max(vol, wt) > 100 ? (vol >= wt ? "Over the volume" : "Over the payload") : vol >= wt ? "Volume limits it" : "Weight limits it";
      return [
        { label: "Volume used", value: vol, unit: "%", main: true, note },
        { label: "Weight used", value: wt, unit: "%" },
      ];
    },
    how: [
      "Volume used = cargo m³ ÷ the container's m³ × 100",
      "Weight used = cargo kg ÷ the container's payload × 100",
      "The higher of the two is what limits the load",
    ],
    example: "60 m³ and 12,000 kg in a 40 ft high cube (76 m³, 26,500 kg): 78.95% of the volume and 45.28% of the payload, so volume limits it.",
    check: [["Volume used", 78.947368], ["Weight used", 45.283019]],
    know: [
      "Volume alone can't show a safe fit: package sizes, door size, stacking, floor loading and securing decide that.",
      "Uses typical figures: 20 ft 33 m³ and 28,000 kg, 40 ft 67 m³ and 26,500 kg, 40 ft high cube 76 m³ and 26,500 kg. The container's own plate decides.",
    ],
    topics: [88, 6],
  },
  {
    slug: "fleet-utilization",
    nums: [47],
    group: "kpi",
    title: "Fleet use",
    line: "How many of the fleet's available truck-days were used.",
    fields: [
      { k: "trucks", label: "Trucks", kind: "int", ex: 10, min: 1 },
      { k: "days", label: "Working days in the period", unit: "days", kind: "int", ex: 26, min: 1 },
      { k: "used", label: "Truck-days used", unit: "truck-days", ex: 221 },
    ],
    run: (v) => {
      const avail = n(v, "trucks") * n(v, "days");
      if (!avail) return err("Trucks and working days must be more than 0.");
      const used = n(v, "used");
      if (used > avail) return err("Truck-days used can't be more than trucks × working days.");
      return [
        { label: "Fleet use", value: (used / avail) * 100, unit: "%", main: true },
        { label: "Idle truck-days", value: avail - used, unit: "truck-days", dp: 0 },
      ];
    },
    how: ["Truck-days available = trucks × working days", "Fleet use = truck-days used ÷ truck-days available × 100", "Idle truck-days = available − used"],
    example: "10 trucks over 26 working days give 260 truck-days; 221 used is 85%, with 39 idle.",
    check: [["Fleet use", 85], ["Idle truck-days", 39]],
    know: [
      "Say what counts as used: loaded, on a trip, or out of the yard.",
      "Count trucks off the road for repair apart from idle ones, so availability and use stay separate.",
    ],
    topics: [77],
  },
  {
    slug: "truck-cost",
    nums: [48],
    group: "kpi",
    title: "Truck running cost",
    line: "What one truck costs to run each month, and per kilometre.",
    money: true,
    fields: [
      { k: "km", label: "Kilometres per month", unit: "km", ex: 8000 },
      { k: "use", label: "Fuel use", unit: "litres per 100 km", ex: 30 },
      { k: "fuel", label: "Fuel price per litre", unit: "$", ex: 3 },
      { k: "driver", label: "Driver cost per month", unit: "$", ex: 6000 },
      { k: "maint", label: "Maintenance and tyres per km", unit: "$", ex: 0.25 },
      { k: "fixed", label: "Insurance, permits and other fixed costs per month", unit: "$", ex: 2800, optional: true },
    ],
    run: (v) => {
      const km = n(v, "km");
      if (!km) return err("Enter the kilometres driven.");
      const fuel = (km * n(v, "use")) / 100 * n(v, "fuel");
      const month = fuel + n(v, "driver") + km * n(v, "maint") + n(v, "fixed");
      return [
        { label: "Cost per month", value: month, unit: "$", main: true },
        { label: "Cost per km", value: month / km, unit: "$" },
        { label: "Fuel per month", value: fuel, unit: "$" },
      ];
    },
    how: [
      "Fuel per month = km × litres per 100 km ÷ 100 × fuel price",
      "Cost per month = fuel + driver + km × maintenance and tyres per km + fixed costs",
      "Cost per km = cost per month ÷ km",
    ],
    example: "8,000 km a month at 30 litres per 100 km and 3.00 a litre: fuel 7,200; with driver 6,000, maintenance 2,000 and fixed costs 2,800, 18,000 a month or 2.25 per km.",
    check: [["Cost per month", 18000], ["Cost per km", 2.25], ["Fuel per month", 7200]],
    know: [
      "Add the cost of owning the truck (lease, loan or depreciation) for a full cost per km.",
      "Empty kilometres cost the same as loaded ones. Track them.",
    ],
    topics: [77, 78, 99],
  },
];
