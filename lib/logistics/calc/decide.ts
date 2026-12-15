import { err, n, type Calc, type Row } from "./types";

/** Decisions: carbon, air or sea, a split shipment, the cost of owning an asset, and scoring freight bids. */

const BIDDERS = ["A", "B", "C"] as const;

const bidder = (b: string, ex: [number, number, number]) => [
  { k: `p${b}`, label: `Bidder ${b} price`, unit: "$", ex: ex[0], min: 1 },
  { k: `t${b}`, label: `Bidder ${b} transit time`, unit: "days", ex: ex[1], min: 1 },
  { k: `s${b}`, label: `Bidder ${b} service score`, ex: ex[2], max: 10, hint: "0 to 10." },
];

export const DECIDE: Calc[] = [
  {
    slug: "carbon",
    nums: [40],
    group: "decide",
    title: "Carbon emissions",
    line: "The greenhouse gas a shipment gives off, from weight, distance and an emission factor.",
    fields: [
      { k: "t", label: "Weight", unit: "t", ex: 20 },
      { k: "km", label: "Distance", unit: "km", ex: 5000 },
      {
        k: "factor",
        label: "Emission factor",
        unit: "g CO₂e per tonne-km",
        ex: 15,
        hint: "Use your carrier's figure or a published one (GLEC Framework, ISO 14083).",
      },
    ],
    run: (v) => {
      const kg = (n(v, "t") * n(v, "km") * n(v, "factor")) / 1000;
      return [
        { label: "Emissions", value: kg, unit: "kg CO₂e", dp: 0, main: true },
        { label: "In tonnes", value: kg / 1000, unit: "t CO₂e", dp: 2 },
      ];
    },
    how: ["Emissions (kg CO₂e) = tonnes × km × emission factor (g per tonne-km) ÷ 1,000", "Tonnes CO₂e = kg ÷ 1,000"],
    example: "20 tonnes over 5,000 km at 15 g CO₂e per tonne-km: 1,500 kg, or 1.5 tonnes CO₂e.",
    check: [["Emissions", 1500], ["In tonnes", 1.5]],
    know: [
      "The result is only as good as the factor. Use one for the right mode, vehicle and load.",
      "State the boundary: tank-to-wheel (fuel burned) or well-to-wheel (fuel made and burned).",
    ],
    topics: [63, 62],
  },
  {
    slug: "air-vs-sea",
    nums: [41],
    group: "decide",
    title: "Air or sea",
    line: "Air against sea, all in: freight, other costs and the cost of money while the cargo travels.",
    money: true,
    fields: [
      { k: "kg", label: "Air chargeable weight", unit: "kg", ex: 800 },
      { k: "airRate", label: "Air rate per kg", unit: "$", ex: 4.5 },
      { k: "airOther", label: "Other air costs", unit: "$", ex: 400, optional: true },
      { k: "airDays", label: "Air door-to-door days", unit: "days", ex: 3 },
      { k: "sea", label: "Sea freight", unit: "$", ex: 900 },
      { k: "seaOther", label: "Other sea costs", unit: "$", ex: 600, optional: true },
      { k: "seaDays", label: "Sea door-to-door days", unit: "days", ex: 21 },
      { k: "value", label: "Cargo value", unit: "$", ex: 50000 },
      { k: "rate", label: "Cost of money per year", unit: "%", ex: 10, optional: true },
    ],
    run: (v) => {
      const perDay = (n(v, "value") * (n(v, "rate") / 100)) / 365;
      const air = n(v, "kg") * n(v, "airRate") + n(v, "airOther") + perDay * n(v, "airDays");
      const sea = n(v, "sea") + n(v, "seaOther") + perDay * n(v, "seaDays");
      const note = air > sea ? "Sea is cheaper" : air < sea ? "Air is cheaper" : "Same cost";
      return [
        { label: "Difference", value: Math.abs(air - sea), unit: "$", main: true, note },
        { label: "Air, all in", value: air, unit: "$" },
        { label: "Sea, all in", value: sea, unit: "$" },
        { label: "Days saved by air", value: n(v, "seaDays") - n(v, "airDays"), unit: "days", dp: 0 },
      ];
    },
    how: [
      "Holding cost = cargo value × cost of money × door-to-door days ÷ 365",
      "Air, all in = chargeable weight × rate per kg + other air costs + holding cost",
      "Sea, all in = sea freight + other sea costs + holding cost",
      "Days saved by air = sea days − air days",
    ],
    example:
      "800 kg at 4.50 plus 400, 3 days, against sea at 900 plus 600, 21 days, for cargo worth 50,000 at 10% a year: air 4,041.10, sea 1,787.67, so sea is cheaper by 2,253.42 and air saves 18 days.",
    check: [["Difference", 2253.424658], ["Air, all in", 4041.09589], ["Sea, all in", 1787.671233], ["Days saved by air", 18]],
    know: [
      "This weighs freight and holding cost only. Add what late stock would cost you, such as lost sales or a stopped line.",
      "Use real door-to-door days, with clearance and waiting, not port-to-port transit.",
    ],
    topics: [5, 26, 49],
  },
  {
    slug: "emergency-split",
    nums: [43],
    group: "decide",
    title: "Emergency split shipment",
    line: "Send part by air and the rest by sea: what it costs against all by air or all by sea.",
    money: true,
    fields: [
      { k: "total", label: "Total tonnes", unit: "t", ex: 20 },
      { k: "air", label: "Tonnes sent by air", unit: "t", ex: 5 },
      { k: "airRate", label: "Air cost per tonne", unit: "$", ex: 4000 },
      { k: "seaRate", label: "Sea cost per tonne", unit: "$", ex: 400 },
      { k: "stop", label: "Stoppage cost per day", unit: "$", ex: "", optional: true },
      { k: "days", label: "Stoppage days avoided", unit: "days", ex: "", optional: true },
    ],
    run: (v) => {
      const total = n(v, "total");
      const air = n(v, "air");
      if (!total) return err("Total tonnes must be more than 0.");
      if (air > total) return err("Tonnes sent by air can't be more than the total.");
      const allAir = total * n(v, "airRate");
      const allSea = total * n(v, "seaRate");
      const split = air * n(v, "airRate") + (total - air) * n(v, "seaRate");
      const rows: Row[] = [
        { label: "Split cost", value: split, unit: "$", main: true },
        { label: "Saving against all by air", value: allAir - split, unit: "$" },
        { label: "Extra against all by sea", value: split - allSea, unit: "$" },
        { label: "All by air", value: allAir, unit: "$" },
        { label: "All by sea", value: allSea, unit: "$" },
      ];
      const avoided = n(v, "stop") * n(v, "days");
      if (avoided) rows.push({ label: "Stoppage cost avoided", value: avoided, unit: "$", note: "Cost avoidance, not a freight saving" });
      return rows;
    },
    how: [
      "Split cost = tonnes by air × air cost per tonne + the rest × sea cost per tonne",
      "Saving against all by air = all by air − split cost",
      "Extra against all by sea = split cost − all by sea",
      "Stoppage cost avoided = stoppage cost per day × days avoided",
    ],
    example: "20 tonnes needed, 5 by air at 4,000 a tonne and 15 by sea at 400: 26,000, saving 54,000 against 80,000 all by air and 18,000 more than 8,000 all by sea.",
    check: [["Split cost", 26000], ["Saving against all by air", 54000], ["Extra against all by sea", 18000], ["All by air", 80000], ["All by sea", 8000]],
    know: [
      "Check that the air part lasts until the sea part arrives.",
      "A stoppage avoided is cost avoidance, not a freight saving. Report it apart.",
    ],
    topics: [49, 42],
  },
  {
    slug: "total-cost-of-ownership",
    nums: [49],
    group: "decide",
    title: "Total cost of ownership",
    line: "What a truck, forklift or other asset costs over its life, not just to buy.",
    money: true,
    fields: [
      { k: "buy", label: "Purchase price", unit: "$", ex: 300000 },
      { k: "setup", label: "Freight, duty and setup", unit: "$", ex: 20000, optional: true },
      { k: "years", label: "Years", unit: "years", kind: "int", ex: 5, min: 1 },
      { k: "running", label: "Running cost per year (fuel, labour)", unit: "$", ex: 60000 },
      { k: "maint", label: "Maintenance per year", unit: "$", ex: 25000 },
      { k: "ins", label: "Insurance and permits per year", unit: "$", ex: 11000, optional: true },
      { k: "resale", label: "Value at the end (resale)", unit: "$", ex: 50000, optional: true },
    ],
    run: (v) => {
      const years = n(v, "years");
      if (!years) return err("Years must be at least 1.");
      const before = n(v, "buy") + n(v, "setup") + years * (n(v, "running") + n(v, "maint") + n(v, "ins"));
      const resale = n(v, "resale");
      if (resale > before) return err("The value at the end can't be more than everything spent.");
      const tco = before - resale;
      return [
        { label: "Total cost of ownership", value: tco, unit: "$", main: true },
        { label: "Before resale value", value: before, unit: "$" },
        { label: "Per year", value: tco / years, unit: "$" },
      ];
    },
    how: [
      "Before resale value = purchase price + freight, duty and setup + years × (running + maintenance + insurance and permits per year)",
      "Total cost of ownership = before resale value − value at the end",
      "Per year = total cost of ownership ÷ years",
    ],
    example:
      "300,000 to buy, 20,000 to bring in and set up, then 96,000 a year for 5 years: 800,000 before resale; less 50,000 at the end, 750,000, or 150,000 a year.",
    check: [["Total cost of ownership", 750000], ["Before resale value", 800000], ["Per year", 150000]],
    know: [
      "Compare buying, leasing and outsourcing on the same basis and over the same years.",
      "Count the purchase price or the depreciation, not both.",
      "Add financing and downtime if they apply.",
    ],
    topics: [99],
  },
  {
    slug: "tender-scoring",
    nums: [50],
    group: "decide",
    title: "Freight tender scoring",
    line: "Score three freight bids on price, transit time and service, with your own weights.",
    money: true,
    fields: [
      ...bidder("A", [10000, 20, 8]),
      ...bidder("B", [9000, 25, 7]),
      ...bidder("C", [11000, 18, 9]),
      { k: "wp", label: "Price weight", unit: "%", ex: 60, max: 100 },
      { k: "wt", label: "Transit weight", unit: "%", ex: 20, max: 100 },
      { k: "ws", label: "Service weight", unit: "%", ex: 20, max: 100 },
    ],
    run: (v) => {
      const wp = n(v, "wp");
      const wt = n(v, "wt");
      const ws = n(v, "ws");
      if (Math.abs(wp + wt + ws - 100) > 1e-9) return err("The weights must add up to 100.");
      const low = Math.min(...BIDDERS.map((b) => n(v, `p${b}`)));
      const fast = Math.min(...BIDDERS.map((b) => n(v, `t${b}`)));
      const score = BIDDERS.map(
        (b) => ((low / n(v, `p${b}`)) * 100 * wp + (fast / n(v, `t${b}`)) * 100 * wt + n(v, `s${b}`) * 10 * ws) / 100,
      );
      const top = Math.max(...score);
      const best = BIDDERS.filter((_, i) => top - score[i] < 1e-9);
      return [
        {
          label: "Best bid",
          value: best.length > 1 ? `Bidders ${best.join(" and ")}` : `Bidder ${best[0]}`,
          main: true,
          note: best.length > 1 ? "A tie" : undefined,
        },
        ...BIDDERS.map((b, i) => ({ label: `Bidder ${b} score`, value: score[i], unit: "points", dp: 1 })),
      ];
    },
    how: [
      "Price score = lowest price ÷ this price × 100",
      "Transit score = shortest transit ÷ this transit × 100",
      "Service score = score out of 10 × 10",
      "Total = price score × price weight + transit score × transit weight + service score × service weight (weights add up to 100%)",
    ],
    example:
      "A at 10,000, 20 days, service 8; B at 9,000, 25 days, 7; C at 11,000, 18 days, 9; weights 60/20/20: A 88, B 88.4, C 87.1, so Bidder B is best.",
    check: [["Best bid", "Bidder B"], ["Bidder A score", 88], ["Bidder B score", 88.4], ["Bidder C score", 87.090909]],
    know: [
      "Score only bids that cover the same scope and meet every must-have, such as equipment, free time and compliance.",
      "Agree the weights before you open the bids.",
    ],
    topics: [43, 95],
  },
];
