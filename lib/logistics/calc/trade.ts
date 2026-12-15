import { err, n, s, type Calc, type V } from "./types";

/** Trade terms and origin: regional value content, what a trade deal saves, and two Incoterms side by side. */

const TERMS: [string, string][] = [
  ["EXW", "EXW (Ex Works)"],
  ["FCA", "FCA (Free Carrier)"],
  ["FAS", "FAS (Free Alongside Ship)"],
  ["FOB", "FOB (Free On Board)"],
  ["CFR", "CFR (Cost and Freight)"],
  ["CIF", "CIF (Cost, Insurance and Freight)"],
  ["CPT", "CPT (Carriage Paid To)"],
  ["CIP", "CIP (Carriage and Insurance Paid To)"],
  ["DAP", "DAP (Delivered at Place)"],
  ["DPU", "DPU (Delivered at Place Unloaded)"],
  ["DDP", "DDP (Delivered Duty Paid)"],
];

const OTHER = "Everything you still pay: freight, insurance, clearance, delivery…";

export const TRADE: Calc[] = [
  {
    slug: "regional-value-content",
    nums: [38],
    group: "trade",
    title: "Regional value content (RVC)",
    line: "The share of a product's value that comes from the trade area, against the agreement's threshold.",
    money: true,
    fields: [
      {
        k: "method",
        label: "Method",
        kind: "pick",
        ex: "down",
        pick: [
          ["down", "Build-down (value minus non-originating materials)"],
          ["up", "Build-up (originating materials only)"],
        ],
      },
      { k: "value", label: "Product value", unit: "$", ex: 100000, hint: "The value basis the agreement uses, e.g. FOB or ex-works." },
      { k: "non", label: "Non-originating materials", unit: "$", ex: 55000, show: (v: V) => s(v, "method") === "down" },
      { k: "orig", label: "Originating materials", unit: "$", ex: 45000, show: (v: V) => s(v, "method") === "up" },
      { k: "need", label: "Required RVC", unit: "%", ex: 40, max: 100 },
    ],
    run: (v) => {
      const value = n(v, "value");
      if (!value) return err("The product value must be more than 0.");
      const part = s(v, "method") === "up" ? n(v, "orig") : value - n(v, "non");
      if (part < 0) return err("Non-originating materials can't be more than the product value.");
      if (part > value) return err("Originating materials can't be more than the product value.");
      const rvc = (part / value) * 100;
      const above = rvc - n(v, "need");
      return [
        { label: "RVC", value: rvc, unit: "%", main: true, note: above >= 0 ? "Meets the threshold" : "Below the threshold" },
        { label: "Points above the threshold", value: above, unit: "points" },
      ];
    },
    how: [
      "Build-down: RVC = (product value − non-originating materials) ÷ product value × 100",
      "Build-up: RVC = originating materials ÷ product value × 100",
      "Points above the threshold = RVC − required RVC",
    ],
    example: "A product worth 100,000 with 55,000 of non-originating materials: build-down RVC 45%, 5 points above a 40% threshold.",
    check: [["RVC", 45], ["Points above the threshold", 5]],
    know: [
      "Passing the number alone does not give preferential origin. The agreement's exact rule for the HS code, the proof of origin and the transit conditions decide.",
      "Value the product and the materials the way the agreement says.",
    ],
    topics: [195, 153, 196],
  },
  {
    slug: "preferential-duty",
    nums: [39],
    group: "trade",
    title: "Trade-deal duty saving",
    line: "What a preferential duty rate saves, after the cost of proving origin.",
    money: true,
    fields: [
      { k: "value", label: "Customs value", unit: "$", ex: 200000 },
      { k: "normal", label: "Normal duty", unit: "%", ex: 5 },
      { k: "pref", label: "Preferential duty", unit: "%", ex: 0 },
      { k: "proof", label: "Cost of getting the origin proof", unit: "$", ex: 300, optional: true },
    ],
    run: (v) => {
      const normal = n(v, "value") * (n(v, "normal") / 100);
      const pref = n(v, "value") * (n(v, "pref") / 100);
      const net = normal - pref - n(v, "proof");
      return [
        { label: "Net saving", value: net, unit: "$", main: true, note: net < 0 ? "Costs more than it saves" : undefined },
        { label: "Duty at the normal rate", value: normal, unit: "$" },
        { label: "Duty at the preferential rate", value: pref, unit: "$" },
      ];
    },
    how: [
      "Duty at the normal rate = customs value × normal duty %",
      "Duty at the preferential rate = customs value × preferential duty %",
      "Net saving = normal duty − preferential duty − cost of the origin proof",
    ],
    example: "Customs value 200,000, normal duty 5%, preferential 0%, origin proof 300: duty falls from 10,000 to 0, a net saving of 9,700.",
    check: [["Net saving", 9700], ["Duty at the normal rate", 10000], ["Duty at the preferential rate", 0]],
    know: [
      "Duty only: other taxes and fees are not counted here.",
      "The saving is real only if the goods qualify and customs accepts the proof of origin.",
    ],
    topics: [196, 153],
  },
  {
    slug: "incoterms-compare",
    nums: [42],
    group: "trade",
    title: "Incoterms side by side",
    line: "Two quotes on different Incoterms, with your own costs added, to see which costs you less.",
    money: true,
    fields: [
      { k: "ta", label: "Incoterm A", kind: "pick", ex: "CIF", pick: TERMS },
      { k: "pa", label: "Price under A", unit: "$", ex: 120000 },
      { k: "oa", label: "Your other costs under A", unit: "$", ex: 12000, optional: true, hint: OTHER },
      { k: "tb", label: "Incoterm B", kind: "pick", ex: "FCA", pick: TERMS },
      { k: "pb", label: "Price under B", unit: "$", ex: 105000 },
      { k: "ob", label: "Your other costs under B", unit: "$", ex: 19000, optional: true, hint: OTHER },
    ],
    run: (v) => {
      const ta = s(v, "ta");
      const tb = s(v, "tb");
      if (ta === tb) return err("Choose two different Incoterms.");
      const a = n(v, "pa") + n(v, "oa");
      const b = n(v, "pb") + n(v, "ob");
      const note = a > b ? `${tb} is cheaper` : a < b ? `${ta} is cheaper` : "Same cost";
      return [
        { label: "Difference", value: Math.abs(a - b), unit: "$", main: true, note },
        { label: `Total under ${ta}`, value: a, unit: "$" },
        { label: `Total under ${tb}`, value: b, unit: "$" },
      ];
    },
    how: ["Total under each term = price + your other costs under that term", "Difference = the higher total − the lower total"],
    example: "CIF at 120,000 plus 12,000 of your own costs is 132,000; FCA at 105,000 plus 19,000 is 124,000. FCA is cheaper by 8,000.",
    check: [["Difference", 8000], ["Total under CIF", 132000], ["Total under FCA", 124000]],
    know: [
      "The cheaper total can move risk and work to you: who books and insures the freight, and where risk passes.",
      "DDP needs a seller who is able to import into your country. Check before you accept it.",
      "Count each charge once, under the term where you pay it.",
    ],
    topics: [12, 13, 14, 15],
  },
];
