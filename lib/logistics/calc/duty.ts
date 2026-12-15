import { n, s, type Calc, type Row } from "./types";

/** Duty and tax: what customs charges on the way in, and what the goods cost once landed. */

/** x × a percent entered as 5 for 5% */
const pct = (x: number, rate: number) => (x * rate) / 100;

export const DUTY: Calc[] = [
  {
    slug: "uae-duty",
    nums: [15],
    group: "duty",
    title: "UAE duty and VAT",
    line: "The customs duty and import VAT to budget for in the UAE.",
    money: true,
    fields: [
      { k: "goods", label: "Goods value", unit: "$", ex: 100000 },
      { k: "freight", label: "Freight", unit: "$", ex: 10000, hint: "Enter 0 if the goods value already includes it." },
      { k: "ins", label: "Insurance", unit: "$", ex: 500, optional: true },
      { k: "rate", label: "Duty rate", unit: "%", ex: 5, hint: "5% is the usual GCC rate; some goods are 0% or more. Check your HS code." },
      { k: "vat", label: "VAT rate", unit: "%", ex: 5 },
    ],
    run: (v) => {
      const cv = n(v, "goods") + n(v, "freight") + n(v, "ins");
      const duty = pct(cv, n(v, "rate"));
      const vat = pct(cv + duty, n(v, "vat"));
      return [
        { label: "Duty and VAT", value: duty + vat, unit: "$", main: true },
        { label: "Customs value (CIF)", value: cv, unit: "$" },
        { label: "Customs duty", value: duty, unit: "$" },
        { label: "Import VAT", value: vat, unit: "$" },
      ];
    },
    how: [
      "Customs value (CIF) = goods + freight + insurance",
      "Customs duty = customs value × duty rate",
      "Import VAT = (customs value + duty) × VAT rate",
      "Duty and VAT = customs duty + import VAT",
    ],
    example: "Goods 100,000, freight 10,000 and insurance 500 at 5% duty and 5% VAT: customs value 110,500, duty 5,525, VAT 5,801.25, total 11,326.25.",
    check: [["Duty and VAT", 11326.25], ["Customs value (CIF)", 110500], ["Customs duty", 5525], ["Import VAT", 5801.25]],
    know: [
      "Exemptions, excise goods and value adjustments change the figures.",
      "A VAT-registered business may be able to recover the import VAT.",
      "Never add freight twice: if the invoice is already CIF, enter 0 for freight and insurance.",
    ],
    topics: [20, 25, 38, 40],
  },
  {
    slug: "india-duty",
    nums: [16],
    group: "duty",
    title: "India customs duty",
    line: "The customs duty and IGST on an import into India.",
    money: true,
    fields: [
      { k: "av", label: "Assessable value (CIF)", unit: "$", ex: 1000000 },
      { k: "bcd", label: "Basic customs duty (BCD) rate", unit: "%", ex: 10 },
      { k: "sws", label: "Social welfare surcharge (SWS), on BCD", unit: "%", ex: 10 },
      { k: "igst", label: "IGST rate", unit: "%", ex: 18 },
      { k: "cess", label: "Other duty or cess, on value", unit: "%", ex: "", optional: true },
    ],
    run: (v) => {
      const av = n(v, "av");
      const bcd = pct(av, n(v, "bcd"));
      const sws = pct(bcd, n(v, "sws"));
      const cess = pct(av, n(v, "cess"));
      const igst = pct(av + bcd + sws + cess, n(v, "igst"));
      const total = bcd + sws + cess + igst;
      return [
        { label: "Total duty and tax", value: total, unit: "$", main: true },
        { label: "Basic customs duty (BCD)", value: bcd, unit: "$" },
        { label: "Social welfare surcharge (SWS)", value: sws, unit: "$" },
        { label: "Other duty or cess", value: cess, unit: "$" },
        { label: "IGST", value: igst, unit: "$" },
        { label: "Value with duty and tax", value: av + total, unit: "$" },
      ];
    },
    how: [
      "BCD = assessable value × BCD rate",
      "SWS = BCD × SWS rate",
      "Other duty or cess = assessable value × its rate",
      "IGST = (assessable value + BCD + SWS + other duty) × IGST rate",
      "Total duty and tax = BCD + SWS + other duty + IGST",
    ],
    example: "Assessable value 1,000,000 with 10% BCD, 10% SWS and 18% IGST: BCD 100,000, SWS 10,000, IGST 199,800, total 309,800.",
    check: [
      ["Total duty and tax", 309800],
      ["Basic customs duty (BCD)", 100000],
      ["Social welfare surcharge (SWS)", 10000],
      ["IGST", 199800],
      ["Value with duty and tax", 1309800],
    ],
    know: [
      "Rates come from the tariff and its notifications for the exact HS code. Customs converts the value at its own notified exchange rate.",
      "A registered business can often claim the IGST as input tax credit.",
      "A trade agreement rate, anti-dumping duty or safeguard duty can change the total.",
    ],
    topics: [152, 24],
  },
  {
    slug: "duty",
    nums: [17],
    group: "duty",
    title: "Customs duty (any country)",
    line: "Duty, extra duty and import tax on a customs value, for any country.",
    money: true,
    fields: [
      { k: "cv", label: "Customs value", unit: "$", ex: 100000 },
      { k: "rate", label: "Duty rate", unit: "%", ex: 5 },
      { k: "extra", label: "Extra duty, on value", unit: "%", ex: 20, optional: true, hint: "Anti-dumping or other extra duty." },
      { k: "tax", label: "Tax rate (VAT or GST), on value plus duties", unit: "%", ex: "", optional: true },
      { k: "fees", label: "Fixed fees", unit: "$", ex: "", optional: true },
    ],
    run: (v) => {
      const cv = n(v, "cv");
      const basic = pct(cv, n(v, "rate"));
      const extra = pct(cv, n(v, "extra"));
      const tax = pct(cv + basic + extra, n(v, "tax"));
      const fees = n(v, "fees");
      return [
        { label: "Total duty and tax", value: basic + extra + tax + fees, unit: "$", main: true },
        { label: "Basic duty", value: basic, unit: "$" },
        { label: "Extra duty", value: extra, unit: "$" },
        { label: "Tax", value: tax, unit: "$" },
        { label: "Fees", value: fees, unit: "$" },
      ];
    },
    how: [
      "Basic duty = customs value × duty rate",
      "Extra duty = customs value × extra duty rate",
      "Tax = (customs value + basic duty + extra duty) × tax rate",
      "Total = basic duty + extra duty + tax + fees",
    ],
    example: "Customs value 100,000 with 5% duty and 20% anti-dumping duty, no tax or fees: basic duty 5,000, extra duty 20,000, total 25,000.",
    check: [["Total duty and tax", 25000], ["Basic duty", 5000], ["Extra duty", 20000], ["Tax", 0]],
    know: [
      "Some countries charge duty per kg or per unit, or tax on a different base. Check the local rules.",
      "Anti-dumping and other trade measures cover named goods, origins and exporters only. Check that yours are covered.",
    ],
    topics: [38, 193],
  },
  {
    slug: "vat",
    nums: [18, 19],
    group: "duty",
    title: "VAT: add or take out",
    line: "Take VAT out of a price, or add it on.",
    money: true,
    fields: [
      {
        k: "mode",
        label: "VAT in the price?",
        kind: "pick",
        ex: "out",
        pick: [
          ["out", "The price includes VAT"],
          ["add", "The price is without VAT"],
        ],
      },
      { k: "amount", label: "Price", unit: "$", ex: 10500 },
      { k: "rate", label: "VAT rate", unit: "%", ex: 5 },
    ],
    run: (v) => {
      const amount = n(v, "amount");
      const r = n(v, "rate") / 100;
      const without = s(v, "mode") === "out" ? amount / (1 + r) : amount;
      const vat = s(v, "mode") === "out" ? amount - without : without * r;
      return [
        { label: "VAT", value: vat, unit: "$", main: true },
        { label: "Price without VAT", value: without, unit: "$" },
        { label: "Price with VAT", value: without + vat, unit: "$" },
      ];
    },
    how: [
      "If the price includes VAT: price without VAT = price with VAT ÷ (1 + rate)",
      "VAT = price with VAT − price without VAT",
      "If the price is without VAT: VAT = price without VAT × rate",
    ],
    example: "10,500 including 5% VAT: 10,000 without VAT, and the VAT is 500.",
    check: [["VAT", 500], ["Price without VAT", 10000], ["Price with VAT", 10500]],
    know: [
      "Check whether a price already includes VAT before you add it, or it gets counted twice.",
      "Rates, zero-rating and the reverse charge differ by country and by goods or service.",
    ],
    topics: [40, 25],
  },
  {
    slug: "gst",
    nums: [20],
    group: "duty",
    title: "India GST",
    line: "The GST on an amount, and how it splits into CGST and SGST or IGST.",
    money: true,
    fields: [
      { k: "amount", label: "Amount", unit: "$", ex: 10000 },
      { k: "rate", label: "GST rate", unit: "%", ex: 18, hint: "Rates change. Check the current rate for your goods or service." },
      {
        k: "incl",
        label: "GST in the amount?",
        kind: "pick",
        ex: "no",
        pick: [
          ["no", "The amount is without GST"],
          ["yes", "The amount includes GST"],
        ],
      },
      {
        k: "where",
        label: "Place of supply",
        kind: "pick",
        ex: "intra",
        pick: [
          ["intra", "Within the same state (CGST + SGST)"],
          ["inter", "Another state, or an import (IGST)"],
        ],
      },
    ],
    run: (v) => {
      const amount = n(v, "amount");
      const r = n(v, "rate") / 100;
      const without = s(v, "incl") === "yes" ? amount / (1 + r) : amount;
      const gst = s(v, "incl") === "yes" ? amount - without : without * r;
      const split: Row[] =
        s(v, "where") === "intra"
          ? [
              { label: "CGST", value: gst / 2, unit: "$" },
              { label: "SGST", value: gst / 2, unit: "$" },
            ]
          : [{ label: "IGST", value: gst, unit: "$" }];
      return [
        { label: "GST", value: gst, unit: "$", main: true },
        ...split,
        { label: "Amount without GST", value: without, unit: "$" },
        { label: "Amount with GST", value: without + gst, unit: "$" },
      ];
    },
    how: [
      "Amount without GST: GST = amount × rate",
      "Amount with GST: amount without GST = amount ÷ (1 + rate); GST = amount − that",
      "Within the same state: CGST and SGST are half the GST each",
      "Another state or an import: all of it is IGST",
    ],
    example: "10,000 without GST at 18%, within the same state: GST 1,800 (CGST 900, SGST 900), 11,800 with GST.",
    check: [["GST", 1800], ["CGST", 900], ["SGST", 900], ["Amount without GST", 10000], ["Amount with GST", 11800]],
    know: [
      "On an import, IGST is charged on the value plus customs duty. The India customs duty calculator works that out.",
      "In a union territory without its own legislature, UTGST takes the place of SGST.",
      "A registered business can often claim the GST paid as input tax credit.",
    ],
    topics: [152, 40],
  },
  {
    slug: "landed-cost",
    nums: [21],
    group: "duty",
    title: "Landed cost",
    line: "What the goods cost by the time they reach your door, in total and per unit.",
    money: true,
    fields: [
      { k: "goods", label: "Goods value", unit: "$", ex: 100000 },
      { k: "origin", label: "Origin charges", unit: "$", ex: 2500, optional: true },
      { k: "freight", label: "Freight", unit: "$", ex: 12000 },
      { k: "ins", label: "Insurance", unit: "$", ex: 500, optional: true },
      { k: "duty", label: "Duty rate", unit: "%", ex: 5 },
      { k: "dest", label: "Destination charges", unit: "$", ex: 3500, optional: true },
      { k: "door", label: "Delivery to your door", unit: "$", ex: 2000, optional: true },
      { k: "vat", label: "VAT rate", unit: "%", ex: 5, optional: true },
      {
        k: "recover",
        label: "Can you recover the import VAT?",
        kind: "pick",
        ex: "yes",
        pick: [
          ["yes", "Yes, VAT is recovered"],
          ["no", "No"],
        ],
      },
      { k: "qty", label: "Quantity", unit: "units", kind: "int", ex: 1000, optional: true },
    ],
    run: (v) => {
      const cv = n(v, "goods") + n(v, "origin") + n(v, "freight") + n(v, "ins");
      const duty = pct(cv, n(v, "duty"));
      const vat = pct(cv + duty, n(v, "vat"));
      const recovered = s(v, "recover") === "yes";
      const landed = cv + duty + n(v, "dest") + n(v, "door") + (recovered ? 0 : vat);
      const rows: Row[] = [
        { label: "Landed cost", value: landed, unit: "$", main: true },
        { label: "Customs value", value: cv, unit: "$" },
        { label: "Duty", value: duty, unit: "$" },
        { label: "Import VAT", value: vat, unit: "$", note: vat ? (recovered ? "Recovered: left out of landed cost" : "Not recovered: in landed cost") : undefined },
      ];
      const qty = n(v, "qty");
      if (qty) rows.push({ label: "Per unit", value: landed / qty, unit: "$" });
      return rows;
    },
    how: [
      "Customs value = goods + origin charges + freight + insurance",
      "Duty = customs value × duty rate",
      "Import VAT = (customs value + duty) × VAT rate",
      "Landed cost = customs value + duty + destination charges + delivery, plus the VAT only if you can't recover it",
      "Per unit = landed cost ÷ quantity",
    ],
    example: "Goods 100,000, origin 2,500, freight 12,000, insurance 500, 5% duty, destination 3,500, delivery 2,000, 5% VAT recovered, 1,000 units: customs value 115,000, duty 5,750, VAT 6,037.50, landed cost 126,250, or 126.25 per unit.",
    check: [
      ["Landed cost", 126250],
      ["Customs value", 115000],
      ["Duty", 5750],
      ["Import VAT", 6037.5],
      ["Per unit", 126.25],
    ],
    know: [
      "The customs value must include the right adjustments, and some countries value goods without freight and insurance. Check yours.",
      "VAT you recover is cash paid out for a while, not a cost.",
      "Don't count freight twice when the supplier's price already includes it.",
    ],
    topics: [14, 25, 38],
  },
];
