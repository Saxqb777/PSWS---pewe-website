import { requireUser } from "@/lib/erp/auth";
import { socialForOffice, type Social } from "@/lib/erp/social";
import { Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import { PLATFORMS } from "@/lib/social";
import { wadiName } from "@/lib/wadis";
import { showIndian } from "@/lib/board";
import { addUpdateAction, decideSocialAction } from "./actions";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Social media" };
export const dynamic = "force-dynamic";

const when = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** One page as a card: what it is, the link to check, who sent it, then the buttons on their own line. */
function Row({ s }: { s: Social }) {
  return (
    <li className={styles.card}>
      <b>{s.title}</b>
      <br />
      <small className={styles.muted}>
        {PLATFORMS[s.platform].name}
        {s.wadi ? ` · ${wadiName(s.wadi, "en")}` : ""}
        {s.whose ? ` · ${s.whose === "mine" ? "their own page" : "someone else's page"}` : ""}
      </small>
      <p style={{ margin: "8px 0 0", overflowWrap: "anywhere" }}>
        <a href={s.url} target="_blank" rel="noopener noreferrer">
          {s.url.replace(/^https:\/\/(www\.)?/, "")}
        </a>
      </p>
      <p className={styles.muted} style={{ margin: "8px 0 0" }}>
        Sent by {s.name ?? "the office"} · {when(s.created_at)}
      </p>
      {s.phone && (
        <div className={styles.actions} style={{ marginTop: 10 }}>
          <a href={`tel:+${s.phone}`} className={styles.btnQuiet}>
            Ring {showIndian(s.phone)}
          </a>
        </div>
      )}
      <ErpForm action={decideSocialAction}>
        <input type="hidden" name="id" value={s.id} />
        <div className={styles.actions} style={{ marginTop: 10 }}>
          {s.status === "waiting" && (
            <Submit name="to" value="live">
              Put it up
            </Submit>
          )}
          <Submit quiet name="to" value="removed">
            {s.status === "waiting" ? "Do not put up" : "Take down"}
          </Submit>
        </div>
      </ErpForm>
    </li>
  );
}

function List({ title, rows, none }: { title: string; rows: Social[]; none: string }) {
  return (
    <section style={{ marginTop: 28 }}>
      {/* the count in its own element, so the language switch can still match the heading */}
      <h2 className={styles.h2}>
        <span>
          {title}
          <span className={styles.muted}> ({rows.length})</span>
        </span>
      </h2>
      {!rows.length ? (
        <p className={styles.muted}>{none}</p>
      ) : (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12 }}>
          {rows.map((s) => (
            <Row key={s.id} s={s} />
          ))}
        </ul>
      )}
    </section>
  );
}

/** The website's Social media page: pages people send wait here; the office's videos go up at once. */
export default async function SocialOfficePage() {
  await requireUser("editor");
  const all = await socialForOffice();
  const waiting = all.filter((s) => s.status === "waiting");
  const pages = all.filter((s) => s.status === "live" && s.kind === "page");
  const updates = all.filter((s) => s.status === "live" && s.kind === "update");
  return (
    <>
      <PageHead
        title="Social media"
        sub="Pages that people send from the website's Social media page wait here. Open each link, check it is a real Pewe page and nothing wrong, then put it up. Mobile numbers are shown only here, never on the website."
      />
      <List title="Waiting to be checked" rows={waiting} none="Nothing waiting." />

      <section style={{ marginTop: 28 }}>
        <h2 className={styles.h2}>Follow a channel, or add a post</h2>
        <p className={styles.muted}>A YouTube link (a video or the channel) follows that channel: its newest videos then show on the website by themselves, checked every hour. Any other link shows as a post with a &ldquo;See the latest&rdquo; button.</p>
        <ErpForm action={addUpdateAction}>
          <Chips name="platform" legend="Where is it?" defaultValue="youtube" options={Object.entries(PLATFORMS).map(([value, p]) => ({ value, en: p.name }))} />
          <Field label="Title" hint="Short, as it should show" name="title" wide>
            <input name="title" maxLength={120} />
          </Field>
          <Field label="Link" hint="Copy it with the app's Share button" name="url" wide>
            <input name="url" type="url" inputMode="url" placeholder="https://" maxLength={300} />
          </Field>
          <Submit>Put it up</Submit>
        </ErpForm>
      </section>

      <List title="Channels and posts followed" rows={updates} none="None yet." />
      <List title="Pewe pages on the website" rows={pages} none="None yet." />
    </>
  );
}
