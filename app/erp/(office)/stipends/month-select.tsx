"use client";

/** The month list: picking a month shows it at once. The Show button beside it stays for phones without scripts. */
export function MonthSelect({ months, month, labels }: { months: string[]; month: string; labels: Record<string, string> }) {
  return (
    <select name="month" defaultValue={month} onChange={(e) => e.currentTarget.form?.requestSubmit()}>
      {months.map((m) => (
        <option key={m} value={m}>
          {labels[m]}
        </option>
      ))}
    </select>
  );
}
