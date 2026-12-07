import { requireUser } from "@/lib/erp/auth";
import { picksForOffice } from "@/lib/erp/cricket-pick";
import { showIndian } from "@/lib/board";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Cricket guesses" };
export const dynamic = "force-dynamic";

/** Everyone's "Who will win?" guesses, match by match, with their numbers: to ring the winners. */
export default async function CricketGuessesPage() {
  await requireUser("editor");
  const matches = await picksForOffice();
  return (
    <>
      <PageHead
        title="Cricket guesses"
        sub="Who guessed what on the website's Cricket page. Once a match is over the winner is filled in by itself, and the right guesses are marked. Numbers are shown only here, never on the website."
      />
      {!matches.length && <p className={styles.muted}>No guesses yet. They come in from the Cricket page before each big match.</p>}
      {matches.map((m) => {
        const right = m.picks.filter((p) => m.winner && p.team.toLowerCase() === m.winner.toLowerCase());
        return (
          <section key={m.key} style={{ marginTop: 28 }}>
            <h2 className={styles.h2}>
              {m.title} · {m.key.split("|")[0]}
            </h2>
            <p className={styles.muted}>
              {m.picks.length} guesses ·{" "}
              {m.settled ? (m.winner ? `${m.winner} won · ${right.length} guessed right` : "No winner (tie or no result)") : "Waiting for the result"}
            </p>
            <div style={{ overflowX: "auto" }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Guess</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {m.picks.map((p, i) => (
                    <tr key={i}>
                      <td>{p.name}</td>
                      <td>
                        <a href={`tel:+${p.phone}`}>{showIndian(p.phone)}</a>
                      </td>
                      <td>{p.team}</td>
                      <td>{m.winner && p.team.toLowerCase() === m.winner.toLowerCase() ? "✓ right" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </>
  );
}
