import { COMMITTEE_WORK, MEMBERS_WITHOUT_OFFICE, OFFICE_BEARERS } from "@/lib/committee";
import s from "./committee-chart.module.css";

const post = (p: string) => OFFICE_BEARERS.find((o) => o.post === p)?.name ?? "";

/**
 * The management committee as a chart: the President at the top, the General
 * Secretary and Treasurer, the three committee heads with what each committee
 * does, and the members, who all report to the President. From the minutes.
 */
export function CommitteeChart() {
  const heads = [
    { post: "Head, Zakat Committee", name: post("Head, Zakat Committee"), does: COMMITTEE_WORK.zakat, tone: s.zakat },
    { post: "Head, Development Committee", name: post("Head, Development Committee"), does: COMMITTEE_WORK.development, tone: s.dev },
    { post: "Head, Advisory Committee", name: post("Head, Advisory Committee"), does: "Advises the committee on its decisions.", tone: s.advice },
  ];
  return (
    <figure className={s.chart} aria-label="The management committee" data-tour="committee">
      <div className={s.level}>
        <div className={`${s.card} ${s.top}`}>
          <span className={s.role}>President</span>
          <b className={s.name}>{post("President")}</b>
        </div>
      </div>
      <div className={`${s.level} ${s.two}`}>
        <div className={s.card}>
          <span className={s.role}>General Secretary</span>
          <b className={s.name}>{post("General Secretary")}</b>
        </div>
        <div className={s.card}>
          <span className={s.role}>Treasurer</span>
          <b className={s.name}>{post("Treasurer")}</b>
        </div>
      </div>
      <div className={`${s.level} ${s.three}`}>
        {heads.map((h) => (
          <div key={h.post} className={`${s.card} ${h.tone}`}>
            <span className={s.role}>{h.post}</span>
            <b className={s.name}>{h.name}</b>
            <span className={s.does}>{h.does}</span>
          </div>
        ))}
      </div>
      <div className={s.level}>
        <div className={`${s.card} ${s.members}`}>
          <span className={s.role}>Members of the committee</span>
          <ul>
            {MEMBERS_WITHOUT_OFFICE.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className={s.caption}>Every committee head and member reports to the President.</figcaption>
    </figure>
  );
}
