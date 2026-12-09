import { CHART } from "@/lib/committee";
import s from "./committee-chart.module.css";

/**
 * The management committee as a chart, as Papa drew it: the President at the
 * top, the General Secretary and Treasurer with what each does, the three
 * committee heads, and under each head the members of that committee. Lines
 * join each level, and side lines show that every committee reports straight
 * to the President.
 */
export function CommitteeChart() {
  return (
    <figure className={s.chart} aria-label="The management committee" data-tour="committee">
      <p className={s.sub}>Pewe Social Welfare Society (PSWS): how the committee is organised</p>
      <div className={s.tree}>
        <span className={`${s.rail} ${s.railLeft}`} aria-hidden="true" />
        <span className={`${s.rail} ${s.railRight}`} aria-hidden="true" />

        <div className={s.level}>
          <div className={`${s.card} ${s.top}`}>
            <span className={s.role}>President</span>
            <b className={s.name}>{CHART.president}</b>
          </div>
        </div>

        <div className={`${s.level} ${s.two}`}>
          <div className={s.card}>
            <span className={`${s.role} ${s.roleGreen}`}>General Secretary</span>
            <b className={s.name}>{CHART.secretary.name}</b>
            <span className={s.does}>{CHART.secretary.does}</span>
          </div>
          <div className={s.card}>
            <span className={s.role}>Treasurer</span>
            <b className={s.name}>{CHART.treasurer.name}</b>
            <span className={s.does}>{CHART.treasurer.does}</span>
          </div>
        </div>

        <div className={`${s.level} ${s.three}`}>
          {CHART.teams.map((t, i) => (
            <div key={t.id} className={s.team} data-team={t.id}>
              <div className={`${s.card} ${s.head} ${i === 0 ? s.first : i === CHART.teams.length - 1 ? s.last : ""}`}>
                <span className={s.role}>{t.post}</span>
                <b className={s.name}>{t.head}</b>
                <span className={s.does}>{t.does}</span>
              </div>
              <div className={s.members}>
                <p className={s.membersTitle}>{t.title}</p>
                <ol>
                  {t.members.map((m) => (
                    <li key={m.name}>
                      {m.name}
                      {m.lead && <span className={s.tag}>Lead</span>}
                      {m.outside && <span className={`${s.tag} ${s.tagQuiet}`}>Non-management</span>}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      </div>
      <figcaption className={s.caption}>Every committee head and member reports directly to the President.</figcaption>
    </figure>
  );
}
