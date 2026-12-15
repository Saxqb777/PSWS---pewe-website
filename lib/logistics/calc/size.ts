import { CONTAINERS, CONTAINER_PICK, err, n, s, type Calc, type Row } from "./types";

/** Size and weight: how much space and weight, and what the carrier charges for. */

const TURNS = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
] as const;

/** The most whole boxes of one size in a space, trying each of the 6 ways to turn the box. */
export function bestFit(box: [number, number, number], space: [number, number, number]) {
  let best = { n: 0, along: [0, 0, 0] as [number, number, number] };
  for (const [i, j, k] of TURNS) {
    const a = Math.floor(space[0] / box[i] + 1e-9);
    const b = Math.floor(space[1] / box[j] + 1e-9);
    const h = Math.floor(space[2] / box[k] + 1e-9);
    if (a * b * h > best.n) best = { n: a * b * h, along: [a, b, h] };
  }
  return best;
}

/** Boxes on one flat layer (lying on their base, turned either way). */
function perLayer(l: number, w: number, L: number, W: number) {
  const a = Math.floor(L / l + 1e-9) * Math.floor(W / w + 1e-9);
  const b = Math.floor(L / w + 1e-9) * Math.floor(W / l + 1e-9);
  return Math.max(a, b);
}

const dims = (what: string, ex: [number, number, number]) => [
  { k: "l", label: `${what} length`, unit: "cm", ex: ex[0] },
  { k: "w", label: `${what} width`, unit: "cm", ex: ex[1] },
  { k: "h", label: `${what} height`, unit: "cm", ex: ex[2] },
];

export const SIZE: Calc[] = [
  {
    slug: "cbm",
    nums: [1],
    group: "size",
    title: "CBM (cubic metres)",
    line: "How much space your cargo takes, in cubic metres.",
    fields: [...dims("Box", [120, 100, 150]), { k: "count", label: "Number of boxes", kind: "int", ex: 20, min: 1 }],
    run: (v) => {
      const one = (n(v, "l") * n(v, "w") * n(v, "h")) / 1_000_000;
      if (!one) return err("Length, width and height must all be more than 0.");
      const all = one * n(v, "count");
      return [
        { label: "Total volume", value: all, unit: "m³", dp: 3, main: true },
        { label: "One box", value: one, unit: "m³", dp: 3 },
        { label: "Total in cubic feet", value: all * 35.3147, unit: "ft³", dp: 1 },
      ];
    },
    how: ["One box (m³) = length × width × height in cm ÷ 1,000,000", "Total = one box × number of boxes", "1 m³ = 35.3147 cubic feet"],
    example: "20 boxes of 120 × 100 × 150 cm: 1.8 m³ each, 36 m³ in all.",
    check: [["Total volume", 36], ["One box", 1.8]],
    know: [
      "Measure the outside of the packed box, including pallets and bulges.",
      "Volume does not prove the cargo fits: door size, stacking and weight limits decide that.",
    ],
    topics: [6, 88],
  },
  {
    slug: "air-volumetric-weight",
    nums: [2],
    group: "size",
    title: "Air volumetric weight",
    line: "The weight an airline counts for the space your cargo takes.",
    fields: [
      ...dims("Piece", [120, 80, 100]),
      { k: "pieces", label: "Number of pieces", kind: "int", ex: 5, min: 1 },
      { k: "div", label: "Divisor", unit: "cm³ per kg", ex: 6000, min: 1, hint: "6,000 is common; some carriers and couriers use 5,000. Ask yours." },
    ],
    run: (v) => {
      const cm3 = n(v, "l") * n(v, "w") * n(v, "h") * n(v, "pieces");
      if (!cm3) return err("Length, width and height must all be more than 0.");
      return [
        { label: "Volumetric weight", value: cm3 / n(v, "div"), unit: "kg", dp: 1, main: true },
        { label: "Volume", value: cm3 / 1_000_000, unit: "m³", dp: 3 },
      ];
    },
    how: ["Volumetric weight (kg) = length × width × height in cm × pieces ÷ divisor"],
    example: "5 pieces of 120 × 80 × 100 cm with divisor 6,000: 4.8 m³, volumetric weight 800 kg.",
    check: [["Volumetric weight", 800], ["Volume", 4.8]],
    know: ["The divisor and the rounding rule belong to the carrier. Confirm both before you quote."],
    topics: [26],
  },
  {
    slug: "air-chargeable-weight",
    nums: [3],
    group: "size",
    title: "Air chargeable weight",
    line: "The weight the airline will bill you for: real weight or volume weight, whichever is more.",
    fields: [
      ...dims("Piece", [120, 80, 100]),
      { k: "pieces", label: "Number of pieces", kind: "int", ex: 5, min: 1 },
      { k: "kg", label: "Actual gross weight, all pieces", unit: "kg", ex: 650 },
      { k: "div", label: "Divisor", unit: "cm³ per kg", ex: 6000, min: 1, hint: "6,000 is common; confirm your carrier's." },
    ],
    run: (v) => {
      const vol = (n(v, "l") * n(v, "w") * n(v, "h") * n(v, "pieces")) / n(v, "div");
      if (!vol) return err("Length, width and height must all be more than 0.");
      const kg = n(v, "kg");
      const charge = Math.max(vol, kg);
      return [
        { label: "Chargeable weight", value: charge, unit: "kg", dp: 1, main: true, note: vol > kg ? "Volume decides" : "Real weight decides" },
        { label: "Volumetric weight", value: vol, unit: "kg", dp: 1 },
        { label: "Actual weight", value: kg, unit: "kg", dp: 1 },
      ];
    },
    how: ["Volumetric weight = length × width × height in cm × pieces ÷ divisor", "Chargeable weight = the larger of actual weight and volumetric weight"],
    example: "5 pieces of 120 × 80 × 100 cm weighing 650 kg: volumetric 800 kg, so you pay for 800 kg.",
    check: [["Chargeable weight", 800], ["Volumetric weight", 800]],
    know: ["Carriers round up, often to the next half kilo. Their rule decides the final figure.", "Light, bulky cargo costs more by air than its weight suggests."],
    topics: [26],
  },
  {
    slug: "container-capacity",
    nums: [6],
    group: "size",
    title: "Container capacity",
    line: "How many boxes of one size fit in a container, and how full it gets.",
    fields: [
      { k: "c", label: "Container", kind: "pick", ex: "40hc", pick: CONTAINER_PICK },
      ...dims("Box", [60, 40, 40]),
      { k: "kg", label: "Weight of one box", unit: "kg", ex: 12, optional: true },
    ],
    run: (v) => {
      const c = CONTAINERS[s(v, "c")];
      if (!c) return err("Choose a container.");
      const fit = bestFit([n(v, "l"), n(v, "w"), n(v, "h")], [c.l, c.w, c.h]);
      if (!fit.n) return err("The box is bigger than the container's inside.");
      const boxM3 = (n(v, "l") * n(v, "w") * n(v, "h")) / 1_000_000;
      const rows: Row[] = [
        { label: "Boxes that fit", value: fit.n, unit: "boxes", dp: 0, main: true },
        { label: "Rows × across × high", value: fit.along.join(" × ") },
        { label: "Space used", value: ((fit.n * boxM3) / c.m3) * 100, unit: "%", dp: 1 },
      ];
      const kg = n(v, "kg");
      if (kg) {
        const byWeight = Math.floor(c.kg / kg);
        rows.push({ label: "Weight of a full load", value: fit.n * kg, unit: "kg", dp: 0 });
        rows.push({ label: "Most boxes by payload", value: byWeight, unit: "boxes", dp: 0 });
        if (byWeight < fit.n) rows[0] = { ...rows[0], value: byWeight, note: "Weight limits it first" };
      }
      return rows;
    },
    how: [
      "Try the box each of the 6 ways round; count whole boxes along the length, width and height",
      "Boxes that fit = the best of those",
      "Space used = boxes × one box's m³ ÷ the container's m³",
      "If a weight is given: most boxes by payload = payload ÷ one box's weight",
    ],
    example: "Boxes of 60 × 40 × 40 cm, 12 kg each, in a 40 ft high cube: 20 × 5 × 6 = 600 boxes, about 76% of the space, 7,200 kg.",
    check: [["Boxes that fit", 600], ["Rows × across × high", "20 × 5 × 6"], ["Space used", 75.79], ["Weight of a full load", 7200]],
    know: [
      "Uses typical inside sizes: 20 ft 590 × 235 × 239 cm, 40 ft 1,203 × 235 × 239 cm, 40 ft high cube 1,203 × 235 × 269 cm. Each line's boxes differ a little.",
      "Real loading loses space to pallets, door height, bracing and how boxes may be stacked.",
    ],
    topics: [6, 53, 88],
  },
  {
    slug: "container-payload",
    nums: [7],
    group: "size",
    title: "Container payload and VGM",
    line: "Whether the cargo is within the container's payload, and the gross mass to declare.",
    fields: [
      { k: "c", label: "Container", kind: "pick", ex: "40", pick: CONTAINER_PICK },
      { k: "cargo", label: "Cargo weight", unit: "kg", ex: 24000 },
      { k: "pack", label: "Packaging and pallets", unit: "kg", ex: 500, optional: true },
      { k: "dunnage", label: "Securing material (dunnage, bags, straps)", unit: "kg", ex: 100, optional: true },
      { k: "tare", label: "Container tare weight", unit: "kg", ex: 3800, hint: "Printed on the container door." },
    ],
    run: (v) => {
      const c = CONTAINERS[s(v, "c")];
      if (!c) return err("Choose a container.");
      const load = n(v, "cargo") + n(v, "pack") + n(v, "dunnage");
      if (!load) return err("Enter the cargo weight.");
      const vgm = load + n(v, "tare");
      const left = c.kg - load;
      return [
        { label: "Verified gross mass (VGM)", value: vgm, unit: "kg", dp: 0, main: true },
        { label: "Load inside the box", value: load, unit: "kg", dp: 0 },
        { label: "Payload used", value: (load / c.kg) * 100, unit: "%", dp: 1, note: left < 0 ? "Over payload" : undefined },
        { label: left < 0 ? "Over by" : "Payload left", value: Math.abs(left), unit: "kg", dp: 0 },
      ];
    },
    how: ["Load = cargo + packaging + securing material", "VGM = load + container tare", "Payload used = load ÷ the container's payload × 100"],
    example: "24,000 kg cargo + 500 kg packaging + 100 kg securing + 3,800 kg tare: VGM 28,400 kg (the guide's own example).",
    check: [["Verified gross mass (VGM)", 28400], ["Load inside the box", 24600]],
    know: [
      "Typical payloads used here: 20 ft 28,000 kg, 40 ft 26,500 kg. The plate on the container gives its real figure.",
      "Road limits at origin or destination can be lower than the container's payload.",
      "VGM must come from an approved weighing method, before the carrier's deadline.",
    ],
    topics: [19, 88],
  },
  {
    slug: "pallet-loading",
    nums: [8],
    group: "size",
    title: "Pallet loading",
    line: "How many cartons go on one pallet: per layer, how many layers, and the weight.",
    fields: [
      { k: "pl", label: "Pallet length", unit: "cm", ex: 120 },
      { k: "pw", label: "Pallet width", unit: "cm", ex: 100 },
      ...dims("Carton", [40, 25, 30]),
      { k: "maxh", label: "Most height allowed, pallet included", unit: "cm", ex: 165 },
      { k: "ph", label: "Pallet height", unit: "cm", ex: 15 },
      { k: "kg", label: "Weight of one carton", unit: "kg", ex: 8, optional: true },
      { k: "maxkg", label: "Most weight per pallet", unit: "kg", ex: 1000, optional: true },
    ],
    run: (v) => {
      const ti = perLayer(n(v, "l"), n(v, "w"), n(v, "pl"), n(v, "pw"));
      if (!ti) return err("The carton is bigger than the pallet.");
      const room = n(v, "maxh") - n(v, "ph");
      if (room <= 0) return err("The height allowed must be more than the pallet's own height.");
      const hi = Math.floor(room / n(v, "h") + 1e-9);
      if (!hi) return err("Not even one layer fits under the height allowed.");
      let cartons = ti * hi;
      const rows: Row[] = [
        { label: "Cartons per pallet", value: cartons, unit: "cartons", dp: 0, main: true },
        { label: "Per layer (Ti)", value: ti, dp: 0 },
        { label: "Layers (Hi)", value: hi, dp: 0 },
      ];
      const kg = n(v, "kg");
      if (kg) {
        const maxkg = n(v, "maxkg");
        if (maxkg && cartons * kg > maxkg) {
          cartons = Math.floor(maxkg / kg);
          rows[0] = { ...rows[0], value: cartons, note: "Weight limits it" };
        }
        rows.push({ label: "Cargo weight on the pallet", value: cartons * kg, unit: "kg", dp: 0 });
      }
      return rows;
    },
    how: ["Ti (cartons per layer) = whole cartons across the pallet, turned whichever way fits more", "Hi (layers) = (height allowed − pallet height) ÷ carton height, whole layers only", "Cartons per pallet = Ti × Hi, cut back if the weight limit is lower"],
    example: "Cartons of 40 × 25 × 30 cm on a 120 × 100 cm pallet, 165 cm high with a 15 cm pallet: 12 per layer × 5 layers = 60 cartons, 480 kg.",
    check: [["Cartons per pallet", 60], ["Per layer (Ti)", 12], ["Layers (Hi)", 5]],
    know: ["Straight stacks only; mixed or interlocked patterns can fit more.", "Check the carton's stacking strength, overhang and the racking's load rating."],
    topics: [52, 89],
  },
  {
    slug: "truck-capacity",
    nums: [9],
    group: "size",
    title: "Truck capacity",
    line: "How many pallets a truck can take, by floor space and by weight.",
    fields: [
      { k: "tl", label: "Truck inside length", unit: "cm", ex: 1360 },
      { k: "tw", label: "Truck inside width", unit: "cm", ex: 245 },
      { k: "payload", label: "Truck payload", unit: "kg", ex: 24000 },
      { k: "pl", label: "Pallet length", unit: "cm", ex: 120 },
      { k: "pw", label: "Pallet width", unit: "cm", ex: 80 },
      { k: "kg", label: "Weight of one loaded pallet", unit: "kg", ex: 750 },
      { k: "stack", label: "Pallets stacked two high?", kind: "pick", ex: "no", pick: [["no", "No"], ["yes", "Yes"]] },
    ],
    run: (v) => {
      const floor = perLayer(n(v, "pl"), n(v, "pw"), n(v, "tl"), n(v, "tw"));
      if (!floor) return err("The pallet is bigger than the truck floor.");
      if (!n(v, "kg")) return err("Enter the weight of one loaded pallet.");
      const bySpace = floor * (s(v, "stack") === "yes" ? 2 : 1);
      const byWeight = Math.floor(n(v, "payload") / n(v, "kg"));
      const fits = Math.min(bySpace, byWeight);
      return [
        { label: "Pallets per truck", value: fits, unit: "pallets", dp: 0, main: true, note: byWeight < bySpace ? "Weight limits it" : "Floor space limits it" },
        { label: "By floor space", value: bySpace, unit: "pallets", dp: 0 },
        { label: "By weight", value: byWeight, unit: "pallets", dp: 0 },
        { label: "Load weight", value: fits * n(v, "kg"), unit: "kg", dp: 0 },
      ];
    },
    how: ["By floor = whole pallets along × across the floor, turned whichever way fits more (× 2 if stacked)", "By weight = payload ÷ one pallet's weight, whole pallets", "Pallets per truck = the smaller of the two"],
    example: "A 13.6 m trailer, 245 cm wide, 24,000 kg payload, with 120 × 80 cm pallets of 750 kg: 34 fit on the floor, but the weight allows 32, so 32 pallets.",
    check: [["Pallets per truck", 32], ["By floor space", 34], ["By weight", 32]],
    know: ["Straight rows only; a mixed pattern can sometimes fit one or two more.", "Axle loads, road weight rules and how the load is secured can lower the real figure."],
    topics: [76, 88],
  },
];
