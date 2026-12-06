import type { Metadata } from "next";
import { marriageDates } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { BoardForm } from "@/components/site/board-form";
import { isPostKind } from "@/lib/board";
import { ContactLines, SALAM } from "@/components/site/contact-links";
import { sendPost } from "../actions";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import d from "@/components/site/door.module.css";

export const metadata: Metadata = {
  title: "Send a post · Pewe board",
  description: "Send a marriage, a death, a function, news, a job, a CV, a graduate, something for sale or a number to the Pewe board.",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

/** Anyone sends a post to the Pewe board, with no login; one of the committee puts it up. */
export default async function SendPostPage({ searchParams }: { searchParams: Promise<{ sent?: string; kind?: string; date?: string }> }) {
  const sp = await searchParams;
  const sent = sp.sent === "1";
  const taken = sent ? [] : await marriageDates();
  // from "Put up a marriage" or a free day on the board's calendar
  const kind = isPostKind(sp.kind) ? sp.kind : undefined;
  const date = kind && sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  return (
    <div className={d.door} style={{ minHeight: 0 }}>
    <section className={`${pewe.section} ${p.head} ${d.head}`}>
      <div className={`${p.headGrid} ${d.grid}`}>
        <div className={d.titleBlock}>
          <p className={pewe.eyebrow}>Pewe board · Post bhejiye</p>
          <h1 className={p.title}>
            Send a post <em>to the notice board</em>
          </h1>
        </div>
        <div className={`${pewe.plate} ${d.plate}`}>
          {sent ? (
            <div>
              <p className={d.banner}>
                <b>Received.</b> A committee member will check it before it is shown on the notice board. If anything
                needs checking, they will call you.
              </p>
              <p className={d.small}>
                <a href="/board/send">Send another</a> · <a href="/board">The Pewe board</a> · <a href="/">The front page</a>
              </p>
            </div>
          ) : (
            <BoardForm action={sendPost} taken={taken} initialKind={kind} initialDate={date} />
          )}
        </div>
        <div className={d.lead}>
          <dl className={pewe.facts}>
            <div>
              <dt>What can be posted</dt>
              <dd>Marriages, deaths, functions and meetings, Pewe&rsquo;s news, jobs, people looking for work, graduates, things for sale or needed, and numbers for the directory.</dd>
            </div>
            <div>
              <dt>Who checks it</dt>
              <dd>A committee member checks every post before it is shown.</dd>
            </div>
            <div>
              <dt>What is shown</dt>
              <dd>What you write, your name as Sent by, and a number only if you give one to show. Your own mobile is never shown.</dd>
            </div>
            <div>
              <dt>Marriage dates</dt>
              <dd>Only one marriage is put up for each day, so a date already taken cannot be used again.</dd>
            </div>
          </dl>
          <p className={d.small}>
            Or tell the office: <ContactLines contacts={officeContacts()} text={`${SALAM}\n\nI want to put this on the Pewe board:`} />
          </p>
        </div>
      </div>
    </section>
    </div>
  );
}
