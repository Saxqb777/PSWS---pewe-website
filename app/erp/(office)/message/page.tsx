import { requireUser } from "@/lib/erp/auth";
import { siteMessage } from "@/lib/erp/notices";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { saveHijri, saveMessage, saveReminder } from "./actions";
import { officeReminderSaved } from "@/lib/erp/reminder";
import { HIJRI_SHIFTS, hijriShiftSaved, monthWords, shiftHolds, shiftWords, type HijriShift } from "@/lib/erp/hijri-shift";
import { dayNumberIST, hijriLine, hijriOf } from "@/lib/namaz";
import { islamicDayNow } from "@/lib/islamic-day";

export const metadata = { title: "Website message" };
export const dynamic = "force-dynamic";

/** A message on every page of the website: in the bell, for five seconds when a page opens, and in red if it is urgent. */
export default async function MessagePage() {
  await requireUser("editor");
  const [m, r, saved] = await Promise.all([siteMessage(), officeReminderSaved(), hijriShiftSaved()]);
  const now = new Date();
  const holds = shiftHolds(saved, now);
  const shift: HijriShift = holds ? saved.shift : 0;
  // the website turns the Hijri date at Maghrib, as an Islamic day does: what it shows now, and what it showed before Maghrib today
  const evening = islamicDayNow(now, shift).evening;
  const daytime = (x: number) => {
    const h = hijriOf(dayNumberIST(now), x);
    return `${h.day} ${h.monthName} ${h.year}`;
  };
  const todayIso = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const in3 = new Date(Date.now() + 330 * 60000 + 3 * 86400000).toISOString().slice(0, 10);
  return (
    <>
      <PageHead
        title="Website message"
        sub="One message for everyone who opens the website: it slides in for five seconds and stays in the bell. Tick Urgent for something everyone must see: it then shows in red at the top of every page until its last day."
      />
      <p className={styles.muted}>
        {m ? (
          <>
            Showing now{m.urgent ? " (urgent, in red)" : ""}: <b>{m.text}</b>, until {m.until}.
          </>
        ) : (
          "No message on the website now."
        )}
      </p>
      <ErpForm action={saveMessage}>
        <Field label="The message" hint="A line or two. Plain words." name="text" wide>
          <textarea name="text" rows={3} maxLength={200} defaultValue={m?.text ?? ""} />
        </Field>
        <Field label="Last day it shows" name="until">
          <input name="until" type="date" defaultValue={m?.until ?? in3} />
        </Field>
        <label className={styles.muted} style={{ display: "flex", gap: 10, alignItems: "center", margin: "6px 0 14px" }}>
          <input type="checkbox" name="urgent" defaultChecked={m?.urgent ?? false} style={{ width: 22, height: 22 }} /> Urgent: show it in red at the top of every page
        </label>
        <div className={styles.actions}>
          <Submit>Put it on the website</Submit>
          {m && (
            <Submit quiet name="remove" value="1">
              Take the message down
            </Submit>
          )}
        </div>
      </ErpForm>

      <h2 style={{ margin: "40px 0 6px" }}>Islamic reminder on the front page</h2>
      <p className={styles.muted}>
        The front page shows a reminder for each day by itself (the sacred nights, Jumu&apos;ah, the fasts, a dua). To show your own instead, for
        example a message from the masjid, write it here with its days. Check the words before you save: only what is sure.
      </p>
      <p className={styles.muted}>
        {r && r.until >= todayIso ? (
          <>
            Yours: <b>{r.title}</b>, {r.from} to {r.until}.
          </>
        ) : (
          "None of yours now: the front page shows the reminder for the day."
        )}
      </p>
      <ErpForm action={saveReminder}>
        <Field label="Heading" hint="Short, like: The first night of Rajab" name="title" wide>
          <input name="title" maxLength={80} defaultValue={r?.title ?? ""} />
        </Field>
        <Field label="The reminder" hint="A few lines. Plain words." name="text" wide>
          <textarea name="text" rows={4} maxLength={500} defaultValue={r?.text ?? ""} />
        </Field>
        <Field label="First day it shows" name="from">
          <input name="from" type="date" defaultValue={r?.from ?? todayIso} />
        </Field>
        <Field label="Last day it shows" name="until">
          <input name="until" type="date" defaultValue={r?.until ?? todayIso} />
        </Field>
        <div className={styles.actions}>
          <Submit>Show it on the front page</Submit>
          {r && r.until >= todayIso && (
            <Submit quiet name="remove" value="1">
              Take it down
            </Submit>
          )}
        </div>
      </ErpForm>

      <h2 style={{ margin: "40px 0 6px" }}>Hijri date on the website</h2>
      <p className={styles.muted}>
        The website works the Hijri date out by the calendar. When the moon is seen a day early or late here, move it one day so it matches.
        It changes the date on the front page, Namaz, Calendar and Zakat pages, the Ramadan count and the Islamic reminder.
      </p>
      <p className={styles.muted}>
        The website turns the date at Maghrib, as an Islamic day does: from Maghrib it shows the next day&apos;s date. Each choice below shows
        the date the website shows right now with it{evening ? ", so after Maghrib it is already tonight's date" : ""}.
      </p>
      <p className={styles.muted}>
        Showing now: <b>{hijriLine(now, shift)}</b> ({shiftWords(shift)})
        {evening && <>. Until Maghrib today it showed {daytime(shift)}</>}.
      </p>
      {saved.shift !== 0 && saved.for && (
        <p className={styles.muted}>
          {holds ? (
            <>
              Set on {saved.on ?? "an earlier day"} for {monthWords(saved.for)}: it holds through {monthWords(saved.for, 1)}, then the website goes
              back to the calculated date. Save it again if the moon still differs then.
            </>
          ) : (
            <>
              The change set on {saved.on ?? "an earlier day"} for {monthWords(saved.for)} has ended: the website shows the calculated date again.
            </>
          )}
        </p>
      )}
      <ErpForm action={saveHijri}>
        <Chips
          name="shift"
          legend={evening ? "Tonight's Hijri date" : "Today's Hijri date"}
          hint="Pick the one the masjid gives for now"
          defaultValue={String(shift)}
          options={HIJRI_SHIFTS.map((x) => ({ value: String(x), en: hijriLine(now, x), hi: shiftWords(x) }))}
        />
        <div className={styles.actions}>
          <Submit>Save the Hijri date</Submit>
        </div>
      </ErpForm>
    </>
  );
}
