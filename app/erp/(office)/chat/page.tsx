import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { chatForOffice, isModerator } from "@/lib/erp/chat";
import { showWhen } from "@/lib/erp/labels";
import { WADIS } from "@/lib/wadis";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { moderateAction } from "./actions";

export const metadata = { title: "Pewe chat" };
export const dynamic = "force-dynamic";

const wadiName = (id: string | null) => (id === "out" ? "outside Pewe" : (WADIS.find((w) => w.id === id)?.en ?? null));

/** Looking after the website's open chat: messages that three people reported wait here, hidden, until someone decides. */
export default async function ChatPage() {
  const u = await requireUser("viewer", "/erp/chat");
  if (!isModerator(u)) redirect("/erp?denied=1");
  const all = await chatForOffice();
  const hidden = all.filter((m) => m.hidden);
  const shown = all.filter((m) => !m.hidden);
  const Buttons = ({ id, isHidden }: { id: number; isHidden: boolean }) => (
    <form action={moderateAction} className={styles.actions} style={{ marginTop: 10, flexWrap: "wrap" }}>
      <input type="hidden" name="id" value={id} />
      {isHidden && (
        <button className={styles.btn} name="action" value="show">
          Put it back
        </button>
      )}
      <button className={styles.btnQuiet} name="action" value="remove">
        Remove
      </button>
      <button className={styles.btnQuiet} name="action" value="mute1">
        Remove + mute 1 day
      </button>
      <button className={styles.btnQuiet} name="action" value="mute7">
        Remove + mute 7 days
      </button>
      <button className={styles.btnDanger} name="action" value="muteAll">
        Remove + mute for good
      </button>
    </form>
  );
  const One = ({ m }: { m: (typeof all)[number] }) => (
    <li className={styles.row} style={{ display: "block", padding: "14px 0" }}>
      <p style={{ margin: 0 }}>
        <b>{m.name}</b>
        {wadiName(m.wadi) && <span className={styles.muted}> · {wadiName(m.wadi)}</span>}
        <span className={styles.muted}> · {showWhen(m.at)}</span>
        {m.reports > 0 && (
          <span style={{ marginLeft: 8, color: "#a4472b", fontWeight: 600 }}>
            {m.reports} report{m.reports === 1 ? "" : "s"}
          </span>
        )}
      </p>
      <p style={{ margin: "6px 0 0", whiteSpace: "pre-line" }}>{m.body}</p>
      <Buttons id={m.id} isHidden={m.hidden} />
    </li>
  );
  return (
    <>
      <PageHead
        title="Pewe chat"
        sub="The open chat on the website. A message three people report is hidden until someone here puts it back or removes it. Muting stops that phone from writing."
      >
        <Link href="/chat" className={styles.btnQuiet} target="_blank">
          Open the chat
        </Link>
      </PageHead>
      {/* the count in its own element, so the language switch can still match the heading */}
      <h2 style={{ margin: "24px 0 6px" }}>
        Hidden after reports <span>({hidden.length})</span>
      </h2>
      {hidden.length ? (
        <ul className={styles.list}>
          {hidden.map((m) => (
            <One key={m.id} m={m} />
          ))}
        </ul>
      ) : (
        <Empty>Nothing waiting. No message is hidden now.</Empty>
      )}
      <h2 style={{ margin: "32px 0 6px" }}>In the chat now</h2>
      {shown.length ? (
        <ul className={styles.list}>
          {shown.map((m) => (
            <One key={m.id} m={m} />
          ))}
        </ul>
      ) : (
        <Empty>No messages in the last 30 days.</Empty>
      )}
    </>
  );
}
