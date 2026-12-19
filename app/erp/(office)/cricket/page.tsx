import { requireUser } from "@/lib/erp/auth";
import { cricketPrize, picksForOffice } from "@/lib/erp/cricket-pick";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { savePrize } from "./actions";
import { showIndian } from "@/lib/board";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Cricket guesses" };
export const dynamic = "force-dynamic";

/** Everyone's "Who will win?" guesses, match by match, with their numbers: to ring the winners. */
export default async function CricketGuessesPage() {
  await requireUser("editor");
  const [matches, prize] = await Promise.all([picksForOffice(), cricketPrize()]);
  return (
    <>
      <PageHead
        title="Cricket guesses"
        sub="Who guessed what on the website's Cricket page. Once a match is over the winner is filled in by itself, and the right guesses are marked. Numbers are shown only here, never on the website."
      />
      <section style={{ marginBottom: 28 }}>
        <h2 className={styles.h2}>Prize</h2>
        <p className={styles.muted}>
          {prize ? (
            <>
              Showing now: <b>{prize.prize}</b>, sponsored by <b>{prize.sponsor}</b>.
            </>
          ) : (
            "No prize now. Put one up only when a sponsor gives it; until then the Cricket page says prizes come when a sponsor comes forward."
          )}
        </p>
        <ErpForm action={savePrize}>
          <Field label="The prize" hint="e.g. ₹1,000 for the season's top guesser" name="prize" wide>
            <input name="prize" maxLength={120} defaultValue={prize?.prize ?? ""} />
          </Field>
          <Field label="Sponsored by" hint="The name or shop, as it should show" name="sponsor">
            <input name="sponsor" maxLength={80} defaultValue={prize?.sponsor ?? ""} />
          </Field>
          <Submit>Show the prize</Submit>
          {prize && (
            <Submit quiet name="remove" value="1">
              Take the prize down
            </Submit>
          )}
        </ErpForm>
      </section>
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
                {/* two columns, so it fits a phone at big text; the number is a button to ring */}
                <thead>
                  <tr>
                    <th>Who</th>
                    <th>Guess</th>
                  </tr>
                </thead>
                <tbody>
                  {m.picks.map((p, i) => (
                    <tr key={i}>
                      <td style={{ overflowWrap: "anywhere" }}>
                        {p.name}
                        <br />
                        <a href={`tel:+${p.phone}`} className={styles.btnQuiet} style={{ marginTop: 6, padding: "0 12px" }}>
                          Ring {showIndian(p.phone) || `+${p.phone}`}
                        </a>
                      </td>
                      <td>
                        {p.team}
                        {m.winner && p.team.toLowerCase() === m.winner.toLowerCase() ? " ✓ right" : ""}
                      </td>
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
