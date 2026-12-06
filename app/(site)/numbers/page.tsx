import type { Metadata } from "next";
import { livePosts, type Post } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { DIRECTORY, NUMBER_GROUPS, showIndian, type DirectoryKind } from "@/lib/board";
import { EMERGENCY } from "@/lib/site";
import { ContactLines, SALAM, waLink } from "@/components/site/contact-links";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import n from "@/components/site/numbers.module.css";

export const metadata: Metadata = {
  title: "Pewe numbers",
  description: "The numbers Pewe needs, to call or WhatsApp: the Gram Panchayat, the Talathi, the Police Patil, the doctor, electricity, the ST bus depot, transport and services.",
  // the numbers are people's own: kept out of search engines, like the board
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const isKind = (k: string | null): k is DirectoryKind => !!k && k in DIRECTORY;

/** One number: what it is, who, a line about it, and two big buttons. */
function NumberCard({ x }: { x: Post }) {
  const digits = x.contact;
  const mobile = !!digits && /^91[6-9]/.test(digits);
  const hello = `${SALAM}\n\nI got your number from the Pewe numbers page.`;
  return (
    <li className={n.card}>
      <p className={n.kind}>{isKind(x.field) ? DIRECTORY[x.field] : "Other"}</p>
      <h3 className={n.name}>{x.title}</h3>
      {(x.body || x.place) && <p className={n.line}>{[x.body, x.place].filter(Boolean).join(" · ")}</p>}
      {digits ? (
        <>
          <p className={n.number}>{showIndian(digits)}</p>
          <div className={n.buttons}>
            <a className={n.call} href={`tel:+${digits}`}>
              Call
            </a>
            {mobile && (
              <a className={n.wa} href={waLink(digits, hello)} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            )}
          </div>
        </>
      ) : (
        <p className={n.line}>Number to come. Ask the office.</p>
      )}
    </li>
  );
}

/** Pewe numbers: the village's phone book, to call or WhatsApp in one tap. */
export default async function NumbersPage() {
  const all = (await livePosts().catch(() => [] as Post[])).filter((x) => x.kind === "directory").sort((a, b) => a.id - b.id);
  const office = officeContacts();
  const groups = NUMBER_GROUPS.map((g) => ({
    ...g,
    list: g.kinds.flatMap((k) => all.filter((x) => x.field === k)),
  }));
  // a number whose kind is unknown still shows, under services
  const known = new Set(groups.flatMap((g) => g.list.map((x) => x.id)));
  const loose = all.filter((x) => !known.has(x.id));
  if (loose.length) groups[groups.length - 1].list.push(...loose);

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }}>
            <p className={pewe.eyebrow}>Pewe numbers · Zaroori number</p>
            <h1 className={p.title}>
              Pewe <em>numbers</em>
            </h1>
            <p className={pewe.text}>The numbers Pewe needs, in one place. Tap Call to ring, or WhatsApp to send a message.</p>
            <nav className={n.jump} aria-label="Groups">
              {groups
                .filter((g) => g.list.length)
                .map((g) => (
                  <a key={g.id} href={`#${g.id}`}>
                    {g.en} <span>{g.list.length}</span>
                  </a>
                ))}
            </nav>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Emergency · free from any phone</p>
            <div className={n.sos}>
              {EMERGENCY.map((e) => (
                <a key={e.number} href={`tel:${e.number}`}>
                  <b>{e.number}</b>
                  <span>{e.name}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {groups
        .filter((g) => g.list.length)
        .map((g, i) => (
          <section key={g.id} id={g.id} className={`${pewe.section} ${i % 2 === 0 ? pewe.sectionAlt : ""} ${n.part}`}>
            <div>
              <h2 className={pewe.sectionTitle}>{g.en}</h2>
              <ul className={n.cards}>
                {g.list.map((x) => (
                  <NumberCard key={x.id} x={x} />
                ))}
              </ul>
            </div>
          </section>
        ))}

      {all.length === 0 && (
        <section className={pewe.section}>
          <div>
            <p className={pewe.text}>The numbers are being added. Please look again soon.</p>
          </div>
        </section>
      )}

      <section className={`${pewe.section} ${n.part}`}>
        <div>
          <h2 className={pewe.sectionTitle}>A number missing or wrong?</h2>
          <p className={pewe.text}>Send a number to the notice board. A committee member checks it before it is shown.</p>
          <div className={p.headActions}>
            <a className={pewe.primary} href="/board/send?kind=directory">
              Send a number
            </a>
          </div>
          <p className={pewe.text} style={{ marginTop: 18 }}>
            Or tell the office: <ContactLines contacts={office} text={`${SALAM}\n\nA number on the Pewe numbers page needs changing:`} />
          </p>
        </div>
      </section>
    </>
  );
}
