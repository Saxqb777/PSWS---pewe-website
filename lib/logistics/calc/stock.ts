import { err, n, s, type Calc, type V } from "./types";

/** Stock and warehouse: how long stock lasts, when to order, and what the warehouse charges. */

const simple = (v: V) => s(v, "method") === "simple";
const service = (v: V) => s(v, "method") === "service";

/** Z for each service level (one-sided, normal demand). */
const Z: Record<string, number> = { "90": 1.28, "95": 1.65, "98": 2.05, "99": 2.33 };

export const STOCK: Calc[] = [
  {
    slug: "stock-cover",
    nums: [32],
    group: "stock",
    title: "Stock cover",
    line: "How many days your usable stock lasts at the current rate of use.",
    fields: [
      { k: "stock", label: "Usable stock", unit: "units", ex: 1500 },
      { k: "use", label: "Daily use", unit: "units", ex: 100 },
    ],
    run: (v) => {
      const use = n(v, "use");
      if (!use) return err("Daily use must be more than 0.");
      const days = n(v, "stock") / use;
      return [
        { label: "Days of cover", value: days, unit: "days", dp: 1, main: true },
        { label: "Weeks", value: days / 7, unit: "weeks", dp: 1 },
      ];
    },
    how: ["Days of cover = usable stock ÷ daily use", "Weeks = days of cover ÷ 7"],
    example: "1,500 usable units at 100 a day: 15 days of cover, about 2.1 weeks.",
    check: [["Days of cover", 15], ["Weeks", 2.142857]],
    know: [
      "Count only usable stock: leave out blocked, damaged, expired and reserved stock.",
      "Use the daily use you expect ahead, not only last month's average.",
    ],
    topics: [50],
  },
  {
    slug: "reorder-point",
    nums: [33],
    group: "stock",
    title: "Reorder point",
    line: "The stock level at which to order again, so new stock arrives before you run out.",
    fields: [
      { k: "demand", label: "Daily demand", unit: "units", ex: 100 },
      { k: "lead", label: "Lead time", unit: "days", ex: 10 },
      { k: "safety", label: "Safety stock", unit: "units", ex: 500 },
    ],
    run: (v) => {
      const during = n(v, "demand") * n(v, "lead");
      return [
        { label: "Reorder point", value: during + n(v, "safety"), unit: "units", dp: 0, main: true },
        { label: "Used during lead time", value: during, unit: "units", dp: 0 },
      ];
    },
    how: ["Used during lead time = daily demand × lead time", "Reorder point = used during lead time + safety stock"],
    example: "100 units a day, a 10-day lead time and 500 units of safety stock: reorder at 1,500 units.",
    check: [["Reorder point", 1500], ["Used during lead time", 1000]],
    know: [
      "A simplified rule. Real planning should allow for how much demand and lead time vary.",
      "Compare it with stock on hand plus stock already on order.",
    ],
    topics: [50],
  },
  {
    slug: "safety-stock",
    nums: [34],
    group: "stock",
    title: "Safety stock",
    line: "The extra stock to hold against higher use or a longer wait than usual.",
    fields: [
      {
        k: "method",
        label: "Method",
        kind: "pick",
        ex: "simple",
        pick: [
          ["simple", "Simple: highest use and longest wait"],
          ["service", "By service level"],
        ],
      },
      { k: "high", label: "Highest daily use", unit: "units", ex: 120, show: simple },
      { k: "longest", label: "Longest lead time", unit: "days", ex: 15, show: simple },
      { k: "avg", label: "Average daily use", unit: "units", ex: 100, show: simple },
      { k: "avgLead", label: "Average lead time", unit: "days", ex: 10, show: simple },
      {
        k: "level",
        label: "Service level",
        kind: "pick",
        ex: "95",
        pick: [
          ["90", "90%"],
          ["95", "95%"],
          ["98", "98%"],
          ["99", "99%"],
        ],
        show: service,
      },
      { k: "sd", label: "Standard deviation of daily demand", unit: "units", ex: 20, show: service },
      { k: "lead", label: "Lead time", unit: "days", ex: 9, show: service },
    ],
    run: (v) => {
      let ss: number;
      if (service(v)) {
        const z = Z[s(v, "level")];
        if (!z) return err("Choose a service level.");
        ss = z * n(v, "sd") * Math.sqrt(n(v, "lead"));
      } else {
        ss = n(v, "high") * n(v, "longest") - n(v, "avg") * n(v, "avgLead");
        if (ss < 0) return err("The highest use and longest lead time can't be below the averages.");
      }
      return [{ label: "Safety stock", value: Math.ceil(ss - 1e-9), unit: "units", dp: 0, main: true }];
    },
    how: [
      "Simple: safety stock = highest daily use × longest lead time − average daily use × average lead time",
      "By service level: safety stock = Z × standard deviation of daily demand × √lead time",
      "Z: 90% 1.28, 95% 1.65, 98% 2.05, 99% 2.33",
      "Rounded up to a whole unit",
    ],
    example: "Highest use 120 a day, longest lead time 15 days, average use 100 a day, average lead time 10 days: 1,800 − 1,000 = 800 units.",
    check: [["Safety stock", 800]],
    know: [
      "The service-level method assumes demand varies in a normal pattern and the lead time holds steady.",
      "Review safety stock when demand, suppliers or lead times change.",
    ],
    topics: [50],
  },
  {
    slug: "warehouse-storage",
    nums: [35],
    group: "stock",
    title: "Warehouse storage",
    line: "What pallet storage costs for a period at a daily rate.",
    money: true,
    fields: [
      { k: "pallets", label: "Pallets stored (average)", unit: "pallets", ex: 200 },
      { k: "days", label: "Days", unit: "days", ex: 30 },
      { k: "rate", label: "Rate per pallet per day", unit: "$", ex: 1.5 },
    ],
    run: (v) => {
      const per = n(v, "days") * n(v, "rate");
      return [
        { label: "Storage cost", value: n(v, "pallets") * per, unit: "$", main: true },
        { label: "Per pallet", value: per, unit: "$" },
      ];
    },
    how: ["Storage cost = average pallets × days × rate per pallet per day", "Per pallet = days × rate"],
    example: "200 pallets for 30 days at 1.50 per pallet per day: 9,000, or 45 per pallet.",
    check: [["Storage cost", 9000], ["Per pallet", 45]],
    know: [
      "Check whether the rate is per day, week or month, and how part periods are billed.",
      "Some contracts bill the highest count or by m³ instead. Follow yours.",
    ],
    topics: [82, 80],
  },
  {
    slug: "warehouse-handling",
    nums: [36],
    group: "stock",
    title: "Warehouse bill",
    line: "A warehouse bill for a period: storage plus pallets in and out, unloading and labels.",
    money: true,
    fields: [
      { k: "storage", label: "Storage for the period", unit: "$", ex: 35000, optional: true },
      { k: "in", label: "Pallets received", unit: "pallets", kind: "int", ex: 400 },
      { k: "inRate", label: "Rate per pallet in", unit: "$", ex: 15 },
      { k: "out", label: "Pallets dispatched", unit: "pallets", kind: "int", ex: 480 },
      { k: "outRate", label: "Rate per pallet out", unit: "$", ex: 15 },
      { k: "boxes", label: "Containers unloaded", kind: "int", ex: 30, optional: true },
      { k: "boxRate", label: "Rate per container unloaded", unit: "$", ex: 300, optional: true },
      { k: "labels", label: "Labels or other units", kind: "int", ex: 2000, optional: true },
      { k: "labelRate", label: "Rate per label", unit: "$", ex: 0.5, optional: true },
    ],
    run: (v) => {
      const handling =
        n(v, "in") * n(v, "inRate") + n(v, "out") * n(v, "outRate") + n(v, "boxes") * n(v, "boxRate") + n(v, "labels") * n(v, "labelRate");
      const storage = n(v, "storage");
      return [
        { label: "Warehouse bill", value: storage + handling, unit: "$", main: true },
        { label: "Handling", value: handling, unit: "$" },
        { label: "Storage", value: storage, unit: "$" },
      ];
    },
    how: [
      "Handling = pallets in × rate in + pallets out × rate out + containers × rate per container + labels × rate per label",
      "Warehouse bill = storage + handling",
    ],
    example: "Storage 35,000; 400 pallets in and 480 out at 15 each; 30 containers unloaded at 300; 2,000 labels at 0.50: handling 23,200, bill 58,200.",
    check: [["Warehouse bill", 58200], ["Handling", 23200], ["Storage", 35000]],
    know: [
      "Before tax.",
      "Check the contract's minimum charges and what each rate includes, such as overtime, packing or cold rooms.",
    ],
    topics: [82, 85, 86],
  },
  {
    slug: "inventory-accuracy",
    nums: [45],
    group: "stock",
    title: "Inventory accuracy",
    line: "How many counted records matched the system, as a percentage.",
    fields: [
      { k: "counted", label: "Records counted", kind: "int", ex: 1000, hint: "Items or locations." },
      { k: "matched", label: "Records that matched", kind: "int", ex: 985 },
    ],
    run: (v) => {
      const counted = n(v, "counted");
      const matched = n(v, "matched");
      if (!counted) return err("Records counted must be more than 0.");
      if (matched > counted) return err("Records that matched can't be more than records counted.");
      return [
        { label: "Record accuracy", value: (matched / counted) * 100, unit: "%", main: true },
        { label: "Records with a difference", value: counted - matched, unit: "records", dp: 0 },
      ];
    },
    how: ["Record accuracy = records that matched ÷ records counted × 100", "Records with a difference = records counted − records that matched"],
    example: "985 of 1,000 records matched: 98.5% accuracy, 15 with a difference.",
    check: [["Record accuracy", 98.5], ["Records with a difference", 15]],
    know: [
      "Say what counts as a match (item, location, quantity) and whether a tolerance applies.",
      "Find out why each difference happened, not only how many there were.",
    ],
    topics: [81],
  },
];
