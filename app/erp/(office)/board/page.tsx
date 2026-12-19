import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { BUSINESS_PHOTOS, decidedPosts, marriageDates, marriageOn, postPhotosForOffice, waitingPosts, type Post } from "@/lib/erp/board";
import { POST_KINDS, boardDate, showIndian } from "@/lib/board";
import { canDo, showWhen } from "@/lib/erp/labels";
import { smsLink, waLink, GREETING } from "@/components/site/contact-links";
import { fieldText, shareLink } from "@/components/site/board-post";
import { BoardForm } from "@/components/site/board-form";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { addPostInOffice, changeBusinessAction, decidePostAction, takeDownAction } from "./actions";

export const metadata = { title: "Pewe board" };

/** Whole days since a time. */
const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

const STATUS: Record<Post["status"], string> = { waiting: "Waiting", live: "Up", declined: "Not put up", removed: "Taken down" };

/** One post as the committee sees it: everything sent, with the sender's own number to ring. */
async function PostBody({ p }: { p: Post }) {
  const clash = p.kind === "marriage" && p.event_on && p.status === "waiting" ? await marriageOn(p.event_on, p.id) : null;
  // a business can come with up to 4 photos: the committee sees every one before it goes up
  const photos = p.kind === "business" ? await postPhotosForOffice(p.id) : [];
  const field = fieldText(p);
  const hello = `${GREETING}\n\nAbout your post for the Pewe board: ${p.title}`;
  return (
    <>
      <p style={{ margin: 0 }}>
        <b>{POST_KINDS[p.kind].en}</b>
        {p.event_on && <> · {boardDate(p.event_on)}</>}
        {p.place && <> · {p.place}</>}
        <span className={styles.muted}> · sent {showWhen(p.created_at)}{p.source === "office" ? " in the office" : " from the website"}</span>
        {p.status === "waiting" && daysSince(p.created_at) >= 1 && (
          <span style={{ marginLeft: 8, color: "#a4472b", fontWeight: 600 }}>
            Waiting {daysSince(p.created_at)} day{daysSince(p.created_at) === 1 ? "" : "s"}
          </span>
        )}
      </p>
      <h3 style={{ margin: "6px 0 0", fontSize: 19 }}>{p.title}</h3>
      {field && <p style={{ margin: "6px 0 0", fontWeight: 600 }}>{field}</p>}
      {p.body && <p style={{ margin: "6px 0 0", whiteSpace: "pre-line" }}>{p.body}</p>}
      {clash && (
        <p className={`${styles.banner} ${styles.note}`} style={{ marginTop: 10 }}>
          {boardDate(p.event_on)} already has a marriage on the board: {clash}. Ring the family before putting this one up.
        </p>
      )}
      <p style={{ margin: "10px 0 0" }} className={styles.muted}>
        Shown on the post: {p.contact ? showIndian(p.contact) : "no number (people ask the office)"}
        <br />
        Sent by {p.name}
      </p>
      {/* big buttons, not small links: easier for older fingers */}
      <div className={styles.actions} style={{ marginTop: 8 }}>
        {p.phone && (
          <>
            <a href={`tel:+${p.phone}`} className={styles.btnQuiet}>
              Ring {showIndian(p.phone)}
            </a>
            <a href={waLink(p.phone, hello)} target="_blank" rel="noopener noreferrer" className={styles.btnQuiet}>
              WhatsApp
            </a>
            <a href={smsLink(p.phone, hello)} className={styles.btnQuiet}>
              SMS
            </a>
          </>
        )}
        {p.email && (
          <a href={`mailto:${p.email}`} className={styles.btnQuiet} style={{ overflowWrap: "anywhere" }}>
            {p.email}
          </a>
        )}
        {p.cv && (
          <a href={`/erp/file/${p.cv}`} target="_blank" rel="noopener noreferrer" className={styles.btnQuiet}>
            Open the CV
          </a>
        )}
        {photos.length > 1
          ? photos.map((f, i) => (
              <a key={f.id} href={`/erp/file/${f.id}`} target="_blank" rel="noopener noreferrer" className={styles.btnQuiet}>
                {f.pdf ? `PDF ${i + 1}` : `Photo ${i + 1}`}
              </a>
            ))
          : p.file && (
              <a href={`/erp/file/${p.file.id}`} target="_blank" rel="noopener noreferrer" className={styles.btnQuiet}>
                {p.file.pdf ? "Open the PDF" : "Open the photo"}
              </a>
            )}
      </div>
      {(p.cv || photos.length > 1 || p.file) && (
        <p className={styles.muted} style={{ margin: "6px 0 0", fontSize: 14 }}>
          {p.cv ? "Only the Management sees the CV. " : ""}
          {photos.length > 1 || p.file ? "The photos show on the post once it is up." : ""}
        </p>
      )}
    </>
  );
}

/**
 * A business that is up, changed in the office: its words, which photos stay,
 * and new photos. The first photo is its sign on the list. Nobody is told.
 */
async function ChangeBusiness({ p }: { p: Post }) {
  const photos = await postPhotosForOffice(p.id);
  return (
    <details style={{ marginTop: 10 }}>
      <summary className={styles.link} style={{ cursor: "pointer" }}>
        Change the words or photos
      </summary>
      <ErpForm action={changeBusinessAction.bind(null, p.id)} className={styles.form}>
        <Field label="The business" hint="The shop or service, and whose it is" name="title" wide>
          <input name="title" defaultValue={p.title} maxLength={140} autoComplete="off" />
        </Field>
        <Field label="What it does, and where" name="field" wide>
          <input name="field" defaultValue={p.field ?? ""} maxLength={120} autoComplete="off" />
        </Field>
        <Field label="Place" name="place" wide>
          <input name="place" defaultValue={p.place ?? ""} maxLength={80} autoComplete="off" />
        </Field>
        <Field label="Details" hint="Rates, timings, what they make" name="body" wide>
          <textarea name="body" defaultValue={p.body ?? ""} maxLength={1500} rows={4} />
        </Field>
        {photos.length > 0 && (
          <fieldset style={{ gridColumn: "1 / -1", border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 6 }}>Photos now (untick to take one off)</legend>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {photos.map((f, i) => (
                <label key={f.id} style={{ display: "grid", gap: 4, justifyItems: "center", fontSize: 14 }}>
                  {f.pdf ? (
                    <a href={`/erp/file/${f.id}`} target="_blank" rel="noopener noreferrer">
                      PDF
                    </a>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element -- the photo as kept
                    <img src={`/erp/file/${f.id}`} alt={`Photo ${i + 1}`} width={84} height={84} style={{ objectFit: "cover", borderRadius: 8, border: "1px solid #ddd" }} />
                  )}
                  <span>
                    <input type="checkbox" name="keep" value={f.id} defaultChecked /> Keep{i === 0 ? " (first)" : ""}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Field label="Add photos" hint={`Up to ${BUSINESS_PHOTOS} in all. A poster or a visiting card is fine`} name="photos" wide>
          <input type="file" name="photos" accept="image/jpeg,image/png,image/webp,application/pdf" multiple />
        </Field>
        <fieldset style={{ gridColumn: "1 / -1", border: 0, padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 600, marginBottom: 6 }}>New photos go</legend>
          <label style={{ marginRight: 16 }}>
            <input type="radio" name="where" value="first" defaultChecked /> First (the sign on the list)
          </label>
          <label>
            <input type="radio" name="where" value="last" /> After the others
          </label>
        </fieldset>
        <div>
          <Submit>Save the changes</Submit>
        </div>
      </ErpForm>
    </details>
  );
}

/** The Pewe board in the office: posts waiting for one of the committee, what is up, and a post typed in. */
export default async function OfficeBoardPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const u = await requireUser();
  const editor = canDo(u.role, "editor");
  const tab = (await searchParams).tab;
  const done = tab === "done";
  const add = tab === "add" && editor;
  const [waiting, decided, taken] = await Promise.all([waitingPosts(), done ? decidedPosts() : Promise.resolve([]), add ? marriageDates() : Promise.resolve([])]);
  const live = done ? [] : (await decidedPosts(200)).filter((p) => p.status === "live");

  return (
    <>
      <PageHead
        title="Pewe board"
        sub="Posts anyone sends from the website wait here. A Management member checks each one before it is shown. Ring the sender if anything needs checking."
      >
        <Link href="/board" className={styles.btnQuiet} target="_blank">
          See the board ↗
        </Link>
      </PageHead>

      <nav className={styles.tabs} aria-label="Show">
        <Link href="/erp/board" aria-current={!done && !add ? "page" : undefined}>
          Waiting{waiting.length ? ` (${waiting.length})` : ""} · Up now
        </Link>
        <Link href="/erp/board?tab=done" aria-current={done ? "page" : undefined}>
          Decided lately
        </Link>
        {editor && (
          <Link href="/erp/board?tab=add" aria-current={add ? "page" : undefined}>
            + Put up a post
          </Link>
        )}
      </nav>

      {add ? (
        <section className={styles.card}>
          <p style={{ marginTop: 0 }}>
            For a post told to the office on WhatsApp or at the door, or a number for the directory. It goes up at once.
          </p>
          <BoardForm action={addPostInOffice} taken={taken} office className={styles.form} />
        </section>
      ) : done ? (
        decided.length === 0 ? (
          <Empty>Nothing decided yet.</Empty>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {decided.map((p) => (
              <article key={p.id} className={styles.card} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                <PostBody p={p} />
                <p className={styles.muted} style={{ margin: "10px 0 0" }}>
                  <b>{STATUS[p.status]}</b>
                  {p.decided_by_name && ` by ${p.decided_by_name}`}
                  {p.decided_at && `, ${showWhen(p.decided_at)}`}
                  {p.decision_note && ` · ${p.decision_note}`}
                </p>
              </article>
            ))}
          </div>
        )
      ) : (
        <>
          <h2 className={styles.h2}>Waiting for a Management member</h2>
          {waiting.length === 0 ? (
            <Empty>Nothing waiting. New posts from the website appear here, and the Management&rsquo;s phones are told.</Empty>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {waiting.map((p) => (
                <article key={p.id} className={styles.card} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <PostBody p={p} />
                  {editor && (
                    <ErpForm action={decidePostAction.bind(null, p.id)} className={styles.form}>
                      <Field label="A note" hint="Optional. Why not, if it is not put up" name="note" wide>
                        <input name="note" maxLength={300} autoComplete="off" />
                      </Field>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <Submit name="decision" value="up">
                          Put it up
                        </Submit>
                        <Submit name="decision" value="no" quiet>
                          Don&rsquo;t put up
                        </Submit>
                      </div>
                    </ErpForm>
                  )}
                </article>
              ))}
            </div>
          )}

          <h2 className={styles.h2}>
            {/* the count in its own element, so the language switch can still match the heading */}
            <span>
              Up on the board now <span className={styles.muted}>({live.length})</span>
            </span>
          </h2>
          {live.length === 0 ? (
            <Empty>Nothing is up yet.</Empty>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {live.map((p) => (
                <article key={p.id} className={styles.card} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <PostBody p={p} />
                  <p className={styles.muted} style={{ margin: "10px 0 0" }}>
                    Put up{p.decided_by_name ? ` by ${p.decided_by_name}` : ""}
                    {p.decided_at ? `, ${showWhen(p.decided_at)}` : ""}
                    {p.ends_on ? ` · comes down after ${boardDate(p.ends_on)}` : " · stays up"}
                  </p>
                  <p style={{ margin: "10px 0 0" }}>
                    <a className={styles.link} href={shareLink(p)} target="_blank" rel="noopener noreferrer">
                      Share to the WhatsApp group
                    </a>
                    <span className={styles.muted}> · WhatsApp opens with the post written; pick the PSWS group and send</span>
                  </p>
                  {editor && p.kind === "business" && <ChangeBusiness p={p} />}
                  {editor && (
                    <ErpForm action={takeDownAction.bind(null, p.id)} className={styles.form} confirm="Take this post down from the board?">
                      <Submit quiet>Take it down</Submit>
                    </ErpForm>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
