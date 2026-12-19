import { requireUser } from "@/lib/erp/auth";
import { liveFlashes } from "@/lib/erp/flash-office";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { saveFlash, takeDownFlash } from "./actions";

export const metadata = { title: "Front page flash" };
export const dynamic = "force-dynamic";

const KIND_WORDS = { urgent: "Urgent", notice: "Notice", news: "Pewe news" } as const;

/** When a flash ends, as "Fri 11 Dec, 6:30 pm" in Pewe's time. */
const ends = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** The office's own flashes at the top of the front page, each up until its hour. */
export default async function FlashPage() {
  await requireUser("editor");
  const live = await liveFlashes();
  return (
    <>
      <PageHead
        title="Front page flash"
        sub="A line or two at the top of the front page, until the hour you pick. Urgent ones come first, before deaths and the cricket score. At most four flashes show at once."
      />

      <h2 style={{ margin: "10px 0 6px" }}>Up now</h2>
      {live.length === 0 ? (
        <p className={styles.muted}>None of yours. The front page shows only deaths, the cricket and the board&apos;s news.</p>
      ) : (
        <ul className={styles.list}>
          {live.map((f) => (
            <li key={f.id} className={styles.row} style={{ display: "block", padding: "14px 0" }}>
              <b>{KIND_WORDS[f.kind]}</b>
              <span className={styles.muted}>
                {" "}
                · until {ends(f.ends_at)}
                {f.pushed ? " · sent to phones" : ""}
                {f.href ? ` · goes to ${f.href}` : ""}
              </span>
              <p style={{ margin: "6px 0 0" }}>{f.text}</p>
              <form action={takeDownFlash} className={styles.actions} style={{ marginTop: 10 }}>
                <input type="hidden" name="id" value={f.id} />
                <button className={styles.btnQuiet}>Take it down</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2 style={{ margin: "40px 0 6px" }}>Put up a flash</h2>
      <ErpForm action={saveFlash} resetOnDone>
        <Chips
          name="kind"
          legend="What kind"
          defaultValue="notice"
          options={[
            { value: "urgent", en: "Urgent", hi: "Everyone must see it now" },
            { value: "notice", en: "Notice", hi: "From the office" },
            { value: "news", en: "Pewe news", hi: "Something that happened" },
          ]}
        />
        <Field label="The flash" hint="A line or two. Plain words. No personal names." name="text" wide>
          <textarea name="text" rows={3} maxLength={200} />
        </Field>
        <Field label="Page it opens" hint="Optional. A page of this website, like /board or /namaz" name="href">
          <input name="href" maxLength={120} placeholder="/board" />
        </Field>
        <Chips
          name="hours"
          legend="Stays up for"
          defaultValue="24"
          options={[
            { value: "2", en: "2 hours" },
            { value: "6", en: "6 hours" },
            { value: "12", en: "12 hours" },
            { value: "24", en: "1 day" },
            { value: "48", en: "2 days" },
            { value: "72", en: "3 days" },
          ]}
        />
        <label className={styles.muted} style={{ display: "flex", gap: 10, alignItems: "center", margin: "6px 0 14px" }}>
          <input type="checkbox" name="push" style={{ width: 22, height: 22 }} /> Urgent only: also send it to the phones that turned
          notifications on
        </label>
        <div className={styles.actions}>
          <Submit>Put it on the front page</Submit>
        </div>
      </ErpForm>
    </>
  );
}
