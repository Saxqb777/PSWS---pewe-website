import { err, n, type Calc } from "./types";

/** Money: savings against an old rate, budgets, fuel surcharges and the cost of money tied up in stock. */

export const MONEY: Calc[] = [
  {
    slug: "freight-savings",
    nums: [29],
    group: "money",
    title: "Freight savings",
    line: "What a new rate saves against the old one, in money and in percent.",
    money: true,
    fields: [
      { k: "old", label: "Comparable old rate per unit", unit: "$", ex: 4500 },
      { k: "now", label: "New rate per unit", unit: "$", ex: 3800 },
      { k: "units", label: "Units (containers or shipments)", kind: "int", ex: 100 },
    ],
    run: (v) => {
      const old = n(v, "old");
      if (!old) return err("The old rate must be more than 0.");
      const per = old - n(v, "now");
      const all = per * n(v, "units");
      return [
        { label: "Savings", value: Math.abs(all), unit: "$", main: true, note: all < 0 ? "Costs more" : undefined },
        { label: "Savings per unit", value: per, unit: "$" },
        { label: "Savings %", value: (per / old) * 100, unit: "%" },
      ];
    },
    how: ["Savings per unit = old rate − new rate", "Savings = savings per unit × units", "Savings % = savings per unit ÷ old rate × 100"],
    example: "A comparable rate that falls from 4,500 to 3,800 across 100 containers: 700 per container, 70,000 in all, 15.56%.",
    check: [["Savings", 70000], ["Savings per unit", 700], ["Savings %", 15.555556]],
    know: [
      "Compare like for like: the same scope, route and equipment before and after.",
      "Cost avoidance and budget variance are not savings. Report them apart.",
    ],
    topics: [42, 41],
  },
  {
    slug: "budget-variance",
    nums: [30],
    group: "money",
    title: "Budget variance",
    line: "How far actual spend is from the budget, and which way.",
    money: true,
    fields: [
      { k: "budget", label: "Budget", unit: "$", ex: 370000 },
      { k: "actual", label: "Actual spend", unit: "$", ex: 340000 },
    ],
    run: (v) => {
      const budget = n(v, "budget");
      if (!budget) return err("The budget must be more than 0.");
      const diff = budget - n(v, "actual");
      const note = diff > 0 ? "Under budget" : diff < 0 ? "Over budget" : "On budget";
      return [
        { label: "Variance", value: Math.abs(diff), unit: "$", main: true, note },
        { label: "Variance %", value: Math.abs((diff / budget) * 100), unit: "%" },
      ];
    },
    how: ["Variance = budget − actual", "Variance % = variance ÷ budget × 100", "Above 0 is under budget; below 0 is over budget"],
    example: "A budget of 370,000 against 340,000 spent: 30,000 under budget, 8.11%.",
    check: [["Variance", 30000], ["Variance %", 8.108108]],
    know: [
      "Compare actual spend with the scope the budget approved. Less work done is not a saving.",
      "Under budget is a variance, not a saving.",
    ],
    topics: [41],
  },
  {
    slug: "fuel-surcharge",
    nums: [31],
    group: "money",
    title: "Fuel surcharge",
    line: "What a change in fuel price adds to the freight, by the contract's formula.",
    money: true,
    fields: [
      { k: "base", label: "Base freight", unit: "$", ex: 3000 },
      { k: "share", label: "Fuel share of freight", unit: "%", ex: 30, max: 100 },
      { k: "was", label: "Base fuel price", unit: "$", ex: 2.8, min: 0.01, hint: "The fuel price the base freight was set at." },
      { k: "now", label: "Current fuel price", unit: "$", ex: 3.5 },
    ],
    run: (v) => {
      const base = n(v, "base");
      if (!base) return err("The base freight must be more than 0.");
      const extra = base * (n(v, "share") / 100) * (n(v, "now") / n(v, "was") - 1);
      return [
        { label: "Fuel surcharge", value: extra, unit: "$", main: true, note: extra < 0 ? "Price fell: a reduction" : undefined },
        { label: "Revised freight", value: base + extra, unit: "$" },
        { label: "Surcharge %", value: (extra / base) * 100, unit: "%" },
      ];
    },
    how: [
      "Fuel surcharge = base freight × fuel share × (current fuel price ÷ base fuel price − 1)",
      "Revised freight = base freight + fuel surcharge",
      "Surcharge % = fuel surcharge ÷ base freight × 100",
    ],
    example: "Base freight 3,000 with a 30% fuel share, fuel up from 2.80 to 3.50: surcharge 225, revised freight 3,225, 7.5% more.",
    check: [["Fuel surcharge", 225], ["Revised freight", 3225], ["Surcharge %", 7.5]],
    know: [
      "Use the contract's own fuel index, base price, threshold and timing.",
      "Only the fuel share moves: a 25% rise in fuel is not a 25% rise in freight.",
    ],
    topics: [78],
  },
  {
    slug: "inventory-financing",
    nums: [37],
    group: "money",
    title: "Cost of money in stock",
    line: "What it costs to have money tied up in stock for a number of days.",
    money: true,
    fields: [
      { k: "value", label: "Stock value", unit: "$", ex: 500000 },
      { k: "rate", label: "Annual interest rate", unit: "%", ex: 8 },
      { k: "days", label: "Days held", unit: "days", kind: "int", ex: 45 },
    ],
    run: (v) => {
      const perDay = (n(v, "value") * (n(v, "rate") / 100)) / 365;
      return [
        { label: "Financing cost", value: perDay * n(v, "days"), unit: "$", main: true },
        { label: "Per day", value: perDay, unit: "$" },
      ];
    },
    how: ["Financing cost = stock value × annual rate × days held ÷ 365", "Per day = stock value × annual rate ÷ 365"],
    example: "Stock worth 500,000 held for 45 days at 8% a year: 4,931.51, or 109.59 a day.",
    check: [["Financing cost", 4931.506849], ["Per day", 109.589041]],
    know: [
      "A simple estimate. Use the rate your business actually pays or expects to earn.",
      "Keep deposits you will get back apart from cost that is spent for good.",
    ],
    topics: [56],
  },
];
