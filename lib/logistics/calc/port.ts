import { daysBetween, err, n, plusDays, s, showDate, weekday, type Calc, type Field, type Result, type Row, type V } from "./types";

/** Port and time: free time, what the days past it cost, and when cargo arrives. */

/** The same six questions for demurrage and detention; only the days asked differ. */
const slabFields = (days: string, hint: string, ex: [number, number, number, number, number, number]): Field[] => [
  { k: "boxes", label: "Containers", kind: "int", ex: ex[0], min: 1 },
  { k: "days", label: days, unit: "days", kind: "int", ex: ex[1], hint },
  { k: "free", label: "Free days", unit: "days", kind: "int", ex: ex[2] },
  { k: "r1", label: "First-slab rate per container per day", unit: "$", ex: ex[3] },
  { k: "d1", label: "Days in the first slab", unit: "days", kind: "int", ex: ex[4] },
  { k: "r2", label: "Rate after the first slab", unit: "$", ex: ex[5] },
];

/** Days past free time, charged at the first-slab rate and then the later rate. */
const slabRun = (total: string) => (v: V): Result => {
  const chargeable = Math.max(n(v, "days") - n(v, "free"), 0);
  const first = Math.min(chargeable, n(v, "d1"));
  const per = first * n(v, "r1") + (chargeable - first) * n(v, "r2");
  return [
    { label: total, value: per * n(v, "boxes"), unit: "$", main: true, note: chargeable ? undefined : "Within free time" },
    { label: "Chargeable days", value: chargeable, unit: "days", dp: 0 },
    { label: "Per container", value: per, unit: "$" },
  ];
};

const slabHow = (days: string, total: string) => [
  `Chargeable days = ${days} − free days (not below 0)`,
  "First-slab days = chargeable days, up to the days in the first slab; the rest are at the later rate",
  "Per container = first-slab days × first rate + the rest × later rate",
  `${total} = per container × containers`,
];

/** Days that don't count toward free time: 0 Sunday … 6 Saturday */
const OFF: Record<string, number[]> = { none: [], fri: [5], satsun: [0, 6], sun: [0] };

export const PORT: Calc[] = [
  {
    slug: "demurrage",
    nums: [22],
    group: "port",
    title: "Demurrage",
    line: "What you pay when full containers stay in the terminal past free time.",
    money: true,
    fields: slabFields("Days at the terminal", "Discharge to gate-out, as your tariff counts them.", [5, 18, 14, 350, 7, 500]),
    run: slabRun("Demurrage"),
    how: slabHow("days at the terminal", "Demurrage"),
    example: "5 containers, 18 days at the terminal, 14 free days, 350 a day for the first 7 days then 500: 4 chargeable days, 1,400 per container, 7,000 in all.",
    check: [["Demurrage", 7000], ["Chargeable days", 4], ["Per container", 1400]],
    know: [
      "Demurrage is for the full container inside the terminal. Port storage is a separate terminal charge.",
      "Check the tariff's start event, how it treats holidays and whether day one counts.",
      "Many tariffs have three or more slabs; this uses two.",
    ],
    topics: [109, 47],
  },
  {
    slug: "detention",
    nums: [23],
    group: "port",
    title: "Detention",
    line: "What you pay when containers stay outside the terminal past free time.",
    money: true,
    fields: slabFields("Days out of the terminal", "Gate-out to empty return, as your tariff counts them.", [2, 15, 7, 150, 5, 250]),
    run: slabRun("Detention"),
    how: slabHow("days out of the terminal", "Detention"),
    example: "2 containers, 15 days out of the terminal, 7 free days, 150 a day for the first 5 days then 250: 8 chargeable days, 1,500 per container, 3,000 in all.",
    check: [["Detention", 3000], ["Chargeable days", 8], ["Per container", 1500]],
    know: [
      "Detention runs while the container is outside the terminal, until the empty is returned.",
      "Some carriers combine demurrage and detention into one clock. Then enter the total days and the combined free time.",
      "Check the tariff's start event and whether day one counts.",
    ],
    topics: [109, 47],
  },
  {
    slug: "port-storage",
    nums: [24],
    group: "port",
    title: "Port storage",
    line: "The terminal's storage charge for cargo left past free time.",
    money: true,
    fields: [
      { k: "units", label: "Units charged (containers, tonnes or m³)", ex: 3 },
      { k: "days", label: "Days in port", unit: "days", kind: "int", ex: 10 },
      { k: "free", label: "Free days", unit: "days", kind: "int", ex: 5 },
      { k: "rate", label: "Rate per unit per day", unit: "$", ex: 60 },
    ],
    run: (v) => {
      const chargeable = Math.max(n(v, "days") - n(v, "free"), 0);
      return [
        { label: "Storage", value: n(v, "units") * chargeable * n(v, "rate"), unit: "$", main: true, note: chargeable ? undefined : "Within free time" },
        { label: "Chargeable days", value: chargeable, unit: "days", dp: 0 },
      ];
    },
    how: ["Chargeable days = days in port − free days (not below 0)", "Storage = units × chargeable days × rate per unit per day"],
    example: "3 containers, 10 days in port, 5 free days, 60 per container per day: 5 chargeable days, 900.",
    check: [["Storage", 900], ["Chargeable days", 5]],
    know: [
      "Storage is the terminal's charge. It can run at the same time as the carrier's demurrage, so check both tariffs.",
      "Many terminals charge in rising slabs; this uses one rate.",
    ],
    topics: [47, 109],
  },
  {
    slug: "free-time",
    nums: [25],
    group: "port",
    title: "Free time expiry",
    line: "The last free day, and the day charges start.",
    fields: [
      { k: "start", label: "Start date (discharge or gate-out, as the tariff says)", kind: "date", ex: "2026-03-10" },
      { k: "free", label: "Free days", unit: "days", kind: "int", ex: 7, min: 1, max: 365 },
      {
        k: "count",
        label: "Counting from",
        kind: "pick",
        ex: "day1",
        pick: [
          ["day1", "The start day is day 1"],
          ["next", "Counting starts the next day"],
        ],
      },
      {
        k: "off",
        label: "Days not counted",
        kind: "pick",
        ex: "none",
        pick: [
          ["none", "Every calendar day counts"],
          ["fri", "Fridays don't count"],
          ["satsun", "Saturdays and Sundays don't count"],
          ["sun", "Sundays don't count"],
        ],
      },
    ],
    run: (v) => {
      const start = s(v, "start");
      const free = n(v, "free");
      if (free < 1) return err("Free days must be at least 1.");
      const off = OFF[s(v, "off")] ?? [];
      let day = s(v, "count") === "next" ? plusDays(start, 1) : start;
      let used = 0;
      for (;;) {
        if (!off.includes(weekday(day))) used++;
        if (used === free) break;
        day = plusDays(day, 1);
      }
      return [
        { label: "Last free day", value: showDate(day), main: true },
        { label: "Charges start", value: showDate(plusDays(day, 1)) },
        { label: "Calendar days to the last free day", value: daysBetween(start, day) + 1, unit: "days", dp: 0 },
      ];
    },
    how: [
      "Begin on the start date, or the next day if the tariff says so",
      "Count each day that is not a day off, until the free days are used up",
      "That day is the last free day; charges start the next calendar day",
    ],
    example: "Start Tue 10 Mar 2026 with 7 free days, the start day counted and every day counting: last free day Mon 16 Mar 2026, charges start Tue 17 Mar 2026.",
    check: [["Last free day", "Mon 16 Mar 2026"], ["Charges start", "Tue 17 Mar 2026"], ["Calendar days to the last free day", 7]],
    know: [
      "Public holidays are not taken out here. Check the port's list.",
      "The tariff decides the start event and whether the start day counts.",
    ],
    topics: [47, 109],
  },
  {
    slug: "transit-time",
    nums: [26],
    group: "port",
    title: "Transit time",
    line: "How many days a shipment took between two dates.",
    fields: [
      { k: "etd", label: "Departure date", kind: "date", ex: "2026-03-02" },
      { k: "eta", label: "Arrival date", kind: "date", ex: "2026-03-23" },
    ],
    run: (v) => {
      const days = daysBetween(s(v, "etd"), s(v, "eta"));
      if (days < 0) return err("The arrival date is before the departure date.");
      return [
        { label: "Days in transit", value: days, unit: "days", dp: 0, main: true },
        { label: "Weeks", value: days / 7, unit: "weeks", dp: 1 },
      ];
    },
    how: ["Days in transit = arrival date − departure date", "Weeks = days ÷ 7"],
    example: "Departing 2 Mar 2026 and arriving 23 Mar 2026: 21 days, 3 weeks.",
    check: [["Days in transit", 21], ["Weeks", 3]],
    know: [
      "Measure between the same events each time, such as sailing to arrival, or the comparison misleads.",
      "Vessel arrival is not discharge, release or delivery.",
    ],
    topics: [45, 46],
  },
  {
    slug: "eta",
    nums: [27],
    group: "port",
    title: "ETA",
    line: "When a shipment should arrive, from its departure date and transit time.",
    fields: [
      { k: "etd", label: "Departure date (ETD)", kind: "date", ex: "2026-03-02" },
      { k: "transit", label: "Transit days", unit: "days", kind: "int", ex: 21, max: 3650 },
      { k: "buffer", label: "Buffer days", unit: "days", kind: "int", ex: 3, max: 3650, optional: true },
    ],
    run: (v) => {
      const eta = plusDays(s(v, "etd"), n(v, "transit"));
      const rows: Row[] = [{ label: "ETA", value: showDate(eta), main: true }];
      if (n(v, "buffer")) rows.push({ label: "ETA with buffer", value: showDate(plusDays(eta, n(v, "buffer"))) });
      return rows;
    },
    how: ["ETA = departure date + transit days", "ETA with buffer = ETA + buffer days"],
    example: "Departing Mon 2 Mar 2026 with 21 days in transit: ETA Mon 23 Mar 2026, or Thu 26 Mar 2026 with 3 days' buffer.",
    check: [["ETA", "Mon 23 Mar 2026"], ["ETA with buffer", "Thu 26 Mar 2026"]],
    know: [
      "The carrier's ETA is not berthing, discharge, release or delivery. Add time for each.",
      "Update it from carrier and terminal milestones as the voyage goes.",
    ],
    topics: [45, 46, 47],
  },
  {
    slug: "delay-cost",
    nums: [28],
    group: "port",
    title: "Cost of a delay",
    line: "What a delay costs in demurrage, detention and other charges.",
    money: true,
    fields: [
      { k: "boxes", label: "Containers", kind: "int", ex: 10, min: 1 },
      { k: "days", label: "Chargeable days", unit: "days", kind: "int", ex: 7 },
      { k: "rate", label: "D&D rate per container per day", unit: "$", ex: 350 },
      { k: "other", label: "Other costs", unit: "$", ex: 15000, optional: true, hint: "Storage, waiting, reefer power, emergency freight." },
    ],
    run: (v) => {
      const dd = n(v, "boxes") * n(v, "days") * n(v, "rate");
      return [
        { label: "Cost of the delay", value: dd + n(v, "other"), unit: "$", main: true },
        { label: "Demurrage and detention", value: dd, unit: "$" },
        { label: "Other costs", value: n(v, "other"), unit: "$" },
      ];
    },
    how: ["Demurrage and detention = containers × chargeable days × rate", "Cost of the delay = demurrage and detention + other costs"],
    example: "10 containers held 7 chargeable days at 350 a day, plus 15,000 of other costs: demurrage and detention 24,500, total 39,500.",
    check: [["Cost of the delay", 39500], ["Demurrage and detention", 24500], ["Other costs", 15000]],
    know: [
      "Use the real slab tariff; the demurrage and detention calculators work it out.",
      "Don't count the same charge twice, such as storage in both D&D and other costs.",
      "Lost sales, penalties and cash tied up are indirect costs, not counted here.",
    ],
    topics: [109, 48],
  },
];
