import { err, n, type Calc, type Row } from "./types";

/** Freight: what the carrier charges, and how to split it. */

export const FREIGHT: Calc[] = [
  {
    slug: "lcl-freight",
    nums: [4],
    group: "freight",
    title: "LCL freight",
    line: "What a part-container load costs, charged by volume or weight, whichever is more.",
    money: true,
    fields: [
      { k: "m3", label: "Volume", unit: "m³", ex: 4.2 },
      { k: "kg", label: "Gross weight", unit: "kg", ex: 2800 },
      { k: "rate", label: "Rate per revenue tonne", unit: "$", ex: 45 },
      { k: "min", label: "Minimum charge", unit: "$", ex: 90, optional: true },
      { k: "other", label: "Other charges per shipment", unit: "$", ex: 120, optional: true },
    ],
    run: (v) => {
      const m3 = n(v, "m3");
      const t = n(v, "kg") / 1000;
      const rt = Math.max(m3, t);
      if (!rt) return err("Enter the volume or the weight.");
      const byRate = rt * n(v, "rate");
      const freight = Math.max(byRate, n(v, "min"));
      return [
        { label: "Total", value: freight + n(v, "other"), unit: "$", main: true },
        { label: "Revenue tonnes (W/M)", value: rt, unit: "RT", dp: 2, note: m3 >= t ? "Volume decides" : "Weight decides" },
        { label: "Ocean freight", value: freight, unit: "$", note: freight > byRate ? "Minimum charge applies" : undefined },
      ];
    },
    how: [
      "Revenue tonnes (W/M) = the larger of m³ and kg ÷ 1,000",
      "Ocean freight = revenue tonnes × rate, or the minimum charge if that is more",
      "Total = ocean freight + other charges",
    ],
    example: "4.2 m³ weighing 2,800 kg at 45 per revenue tonne, minimum 90, other charges 120: 4.2 RT, freight 189, total 309.",
    check: [["Total", 309], ["Revenue tonnes (W/M)", 4.2], ["Ocean freight", 189]],
    know: [
      "Check the tariff's own weight/measure ratio. 1 m³ = 1,000 kg is common at sea, but not every tariff uses it.",
      "On small lots the minimum charge and the CFS charges at both ends can cost more than the freight.",
    ],
    topics: [6, 108],
  },
  {
    slug: "fcl-freight",
    nums: [5],
    group: "freight",
    title: "FCL freight",
    line: "The all-in cost of a full-container shipment, in total and per container.",
    money: true,
    fields: [
      { k: "boxes", label: "Containers", kind: "int", ex: 3, min: 1 },
      { k: "of", label: "Ocean freight per container", unit: "$", ex: 1200 },
      { k: "sur", label: "Surcharges per container", unit: "$", ex: 300, optional: true, hint: "BAF, PSS, ISPS and the like, if not in the freight." },
      { k: "origin", label: "Origin charges per container", unit: "$", ex: 250, optional: true },
      { k: "dest", label: "Destination charges per container", unit: "$", ex: 400, optional: true },
      { k: "once", label: "One-off charges per shipment", unit: "$", ex: 150, optional: true },
    ],
    run: (v) => {
      const per = n(v, "of") + n(v, "sur") + n(v, "origin") + n(v, "dest");
      const total = n(v, "boxes") * per + n(v, "once");
      return [
        { label: "Total", value: total, unit: "$", main: true },
        { label: "All-in per container", value: total / n(v, "boxes"), unit: "$" },
      ];
    },
    how: [
      "Per container = ocean freight + surcharges + origin charges + destination charges",
      "Total = containers × per container + one-off charges",
      "All-in per container = total ÷ containers",
    ],
    example: "3 containers at 1,200 freight, 300 surcharges, 250 origin and 400 destination charges each, plus 150 one-off: total 6,600, or 2,200 per container.",
    check: [["Total", 6600], ["All-in per container", 2200]],
    know: [
      "Surcharge names and what the rate includes vary by contract. Ask for a list of every charge.",
      "Compare quotes all-in, with the same free time, rate validity and charges at both ends.",
    ],
    topics: [6, 108, 43],
  },
  {
    slug: "gri",
    nums: [],
    group: "freight",
    title: "GRI (General Rate Increase)",
    line: "What a line's announced rate rise adds to your freight, in total, in % and per container.",
    money: true,
    fields: [
      { k: "c20", label: "20 ft containers", kind: "int", ex: 4, optional: true },
      { k: "r20", label: "Freight now per 20 ft", unit: "$", ex: 1500, optional: true },
      { k: "g20", label: "GRI per 20 ft", unit: "$", ex: 250, optional: true, hint: "Often given per TEU (one 20 ft)." },
      { k: "c40", label: "40 ft containers", kind: "int", ex: 2, optional: true },
      { k: "r40", label: "Freight now per 40 ft", unit: "$", ex: 2500, optional: true },
      { k: "g40", label: "GRI per 40 ft", unit: "$", ex: 500, optional: true, hint: "Often given per FEU (one 40 ft), usually twice the 20 ft amount." },
    ],
    run: (v) => {
      const c20 = n(v, "c20");
      const c40 = n(v, "c40");
      if (!c20 && !c40) return err("Enter how many 20 ft or 40 ft containers.");
      if ((c20 && !n(v, "g20")) || (c40 && !n(v, "g40"))) return err("Enter the GRI for each container size you ship.");
      const now = c20 * n(v, "r20") + c40 * n(v, "r40");
      const added = c20 * n(v, "g20") + c40 * n(v, "g40");
      const saved = "Saved if the boxes load before it starts";
      if (!now) return [{ label: "GRI added", value: added, unit: "$", main: true, note: saved }];
      const rows: Row[] = [
        { label: "New total", value: now + added, unit: "$", main: true },
        { label: "GRI added", value: added, unit: "$", note: saved },
        { label: "Freight now", value: now, unit: "$" },
        { label: "Increase", value: (added / now) * 100, unit: "%" },
      ];
      if (c20 && n(v, "r20")) rows.push({ label: "New rate per 20 ft", value: n(v, "r20") + n(v, "g20"), unit: "$" });
      if (c40 && n(v, "r40")) rows.push({ label: "New rate per 40 ft", value: n(v, "r40") + n(v, "g40"), unit: "$" });
      return rows;
    },
    how: [
      "Freight now = 20 ft boxes × rate per 20 ft + 40 ft boxes × rate per 40 ft",
      "GRI added = 20 ft boxes × GRI per 20 ft + 40 ft boxes × GRI per 40 ft",
      "New total = freight now + GRI added",
      "Increase = GRI added ÷ freight now × 100",
      "New rate per box = rate now + GRI",
    ],
    example: "4 × 20 ft at 1,500 and 2 × 40 ft at 2,500, with a GRI of 250 per 20 ft and 500 per 40 ft: freight now 11,000, GRI added 2,000, new total 13,000, up 18.18%; new rates 1,750 per 20 ft and 3,000 per 40 ft.",
    check: [
      ["New total", 13000],
      ["GRI added", 2000],
      ["Freight now", 11000],
      ["Increase", 18.181818],
      ["New rate per 20 ft", 1750],
      ["New rate per 40 ft", 3000],
    ],
    know: [
      "Check which date the notice uses: often the day the box is loaded or the ship sails, not the day you booked. A box that misses its ship can end up paying it.",
      "A fixed-rate contract may keep the GRI off your bill. Spot and tariff rates usually take it.",
      "Lines often announce more than the market accepts. Ask for the notice in writing and for the rate you will actually pay.",
      "Leave the rates empty to see only what the GRI adds.",
    ],
    topics: [108, 96, 41],
  },
  {
    slug: "freight-per-unit",
    nums: [10, 11, 12, 13, 14],
    group: "freight",
    title: "Freight per unit",
    line: "Split a freight bill per tonne, kg, carton, pallet or container.",
    money: true,
    fields: [
      { k: "total", label: "Total freight", unit: "$", ex: 18000 },
      { k: "kg", label: "Total weight", unit: "kg", ex: 25000, optional: true },
      { k: "cartons", label: "Cartons", kind: "int", ex: 1250, optional: true },
      { k: "pallets", label: "Pallets", kind: "int", ex: 50, optional: true },
      { k: "boxes", label: "Containers", kind: "int", ex: 2, optional: true },
      { k: "share", label: "Your share by weight", unit: "kg", ex: 8000, optional: true },
    ],
    run: (v) => {
      const total = n(v, "total");
      const kg = n(v, "kg");
      const share = n(v, "share");
      if (!kg && !n(v, "cartons") && !n(v, "pallets") && !n(v, "boxes")) return err("Enter at least one: weight, cartons, pallets or containers.");
      if (share && !kg) return err("Enter the total weight to work out your share.");
      if (share > kg) return err("Your share can't be more than the total weight.");
      const rows: Row[] = [];
      if (kg) {
        rows.push({ label: "Per tonne (MT)", value: total / (kg / 1000), unit: "$" });
        rows.push({ label: "Per kg", value: total / kg, unit: "$" });
      }
      if (n(v, "cartons")) rows.push({ label: "Per carton", value: total / n(v, "cartons"), unit: "$" });
      if (n(v, "pallets")) rows.push({ label: "Per pallet", value: total / n(v, "pallets"), unit: "$" });
      if (n(v, "boxes")) rows.push({ label: "Per container", value: total / n(v, "boxes"), unit: "$" });
      if (share) rows.push({ label: "Share for your weight", value: (total / kg) * share, unit: "$" });
      rows[0] = { ...rows[0], main: true };
      return rows;
    },
    how: [
      "Per tonne = total freight ÷ (weight in kg ÷ 1,000)",
      "Per kg = total freight ÷ weight in kg",
      "Per carton, pallet or container = total freight ÷ how many",
      "Share for your weight = per kg × your kg",
    ],
    example: "Freight of 18,000 for 25,000 kg in 1,250 cartons, 50 pallets and 2 containers: 720 per tonne, 0.72 per kg, 14.40 per carton, 360 per pallet, 9,000 per container; an 8,000 kg share carries 5,760.",
    check: [
      ["Per tonne (MT)", 720],
      ["Per kg", 0.72],
      ["Per carton", 14.4],
      ["Per pallet", 360],
      ["Per container", 9000],
      ["Share for your weight", 5760],
    ],
    know: [
      "Each way of splitting gives a different answer. Pick the one that drove the cost: weight, volume, pallets or containers.",
      "Agree the split before you charge it on to a customer or another department.",
    ],
    topics: [97, 41],
  },
];
