import { requireUser } from "@/lib/erp/auth";
import { musicList } from "@/lib/erp/music";
import { MUSIC_GROUPS } from "@/lib/music";
import { MUSIC } from "@/lib/i18n/media";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { addSong, removeSong } from "./actions";

export const metadata = { title: "Music list" };
export const dynamic = "force-dynamic";

/** The songs on the website's Music page: add a YouTube link, or take one off. */
export default async function MusicListPage() {
  await requireUser("editor");
  const list = await musicList();
  const names = MUSIC.en.groups;
  return (
    <>
      <PageHead
        title="Music list"
        sub="The songs people can play on the website's Music page. Paste a YouTube link: the website checks it with YouTube, and takes its title if you leave Title empty. Prefer the film companies' own channels (Saregama, T-Series, Zee Music, Sony, Tips)."
      />
      <ErpForm action={addSong}>
        <div className={styles.grid}>
          <Field label="YouTube link" hint="From the Share button on YouTube" name="link" wide>
            <input name="link" inputMode="url" autoComplete="off" placeholder="https://youtu.be/…" />
          </Field>
          <Field label="Where it goes" name="group">
            <select name="group" defaultValue="old">
              {MUSIC_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {names[g]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Title" hint="Optional. Short, e.g. Kishore Kumar hits" name="title">
            <input name="title" autoComplete="off" maxLength={100} />
          </Field>
        </div>
        <div className={styles.actions}>
          <Submit>Add to the Music page</Submit>
        </div>
      </ErpForm>
      {/* one form for the whole list: the button says which song, and what happened stays in sight */}
      <ErpForm action={removeSong}>
        {MUSIC_GROUPS.map((g) => {
          const songs = list.filter((s) => s.group === g);
          if (!songs.length) return null;
          return (
            <section key={g} style={{ marginTop: 28 }}>
              <h2 className={styles.h2}>
                {names[g]} · {songs.length}
              </h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {songs.map((s) => (
                  <li
                    key={s.id}
                    style={{ display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid var(--rule, #ddd)" }}
                  >
                    <a href={`https://www.youtube.com/watch?v=${s.id}`} target="_blank" rel="noopener noreferrer">
                      {s.title}
                    </a>
                    <Submit quiet name="id" value={s.id} busy="Taking off…">
                      Take off
                    </Submit>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </ErpForm>
    </>
  );
}
