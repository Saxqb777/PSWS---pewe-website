import type { Metadata } from "next";
import { livePosts, type Post } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { DIRECTORY, NUMBER_GROUPS, showIndian, type DirectoryKind } from "@/lib/board";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { NUMBERS } from "@/lib/i18n/numbers";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import { PageTools } from "@/components/site/page-tools";
import { EMERGENCY } from "@/lib/site";
import { ContactLines, GREETING, waLink } from "@/components/site/contact-links";
import { CallIcon, WaIcon } from "@/components/site/contact-buttons";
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

const OFFICE: Record<Lang, { name: string; line: string }> = {
  en: { name: "PSWS office", line: "The Society's office" },
  hn: { name: "PSWS office", line: "Society ka office" },
  hi: { name: "PSWS दफ़्तर", line: "सोसाइटी का दफ़्तर" },
  mr: { name: "PSWS कार्यालय", line: "संस्थेचे कार्यालय" },
  ur: { name: "PSWS دفتر", line: "سوسائٹی کا دفتر" },
};
const BILL: Record<Lang, string> = {
  en: "Pay the light bill (Mahavitaran)",
  hn: "Light bill bhariye (Mahavitaran)",
  hi: "बिजली का बिल भरिए (महावितरण)",
  mr: "वीज बिल भरा (महावितरण)",
  ur: "بجلی کا بل بھریں (مہاوترن)",
};
const MAHAVITARAN_PAY = "https://wss.mahadiscom.in/wss/wss";

/** One number on one row: who, what, the number, and two buttons. */
function NumberRow({ name, kind, line, digits, lang, bill = false }: { name: string; kind: string; line?: string | null; digits: string | null; lang: Lang; bill?: boolean }) {
  const t = NUMBERS[lang];
  const mobile = !!digits && /^91[6-9]/.test(digits);
  const hello = `${GREETING}\n\nI got your number from the Pewe numbers page.`;
  return (
    <li className={n.row}>
      <div className={n.who}>
        <b className={n.name}>{name}</b>
        <span className={n.kind}>{kind}</span>
        {line && <span className={n.line}>{line}</span>}
        {digits ? <span className={n.number}>{showIndian(digits)}</span> : <span className={n.line}>{t.toCome}</span>}
        {bill && (
          <a className={n.bill} href={MAHAVITARAN_PAY} target="_blank" rel="noopener noreferrer">
            {BILL[lang]} ↗
          </a>
        )}
      </div>
      {digits && (
        <div className={n.buttons}>
          <a className={n.call} href={`tel:+${digits}`} aria-label={`${t.call} ${name}`}>
            <CallIcon />
            {t.call}
          </a>
          {mobile && (
            <a className={n.wa} href={waLink(digits, hello)} target="_blank" rel="noopener noreferrer" aria-label={`${t.wa} ${name}`}>
              <WaIcon />
              {t.wa}
            </a>
          )}
        </div>
      )}
    </li>
  );
}

/** Pewe numbers: the village's phone book, to call or WhatsApp in one tap. */
export default async function NumbersPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = NUMBERS[lang];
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
        <PageTools lang={lang} guide={t.guide} />
        <div className={p.headGrid} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
          <div style={{ minWidth: 0 }}>
            <p className={pewe.eyebrow}>{t.eyebrow}</p>
            <h1 className={p.title}>
              {t.title} <em>{t.titleEm}</em>
            </h1>
            <p className={pewe.text}>{t.lead}</p>
            <nav className={n.jump} aria-label="Groups">
              {groups
                .filter((g) => g.list.length)
                .map((g) => (
                  <a key={g.id} href={`#${g.id}`}>
                    {t.groups[g.id as keyof typeof t.groups]} <span>{g.list.length}</span>
                  </a>
                ))}
            </nav>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>{t.emergency}</p>
            <div className={n.sos}>
              {EMERGENCY.map((e) => (
                <a key={e.number} href={`tel:${e.number}`}>
                  <b>{e.number}</b>
                  <span>{t.sos[e.number] ?? e.name}</span>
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
            <div lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
              <h2 className={pewe.sectionTitle}>{t.groups[g.id as keyof typeof t.groups]}</h2>
              <ul className={n.rows}>
                {g.id === "village" &&
                  office.map((c) => (
                    <NumberRow key={c.tel} name={OFFICE[lang].name} kind={OFFICE[lang].line} digits={c.tel.replace(/^tel:\+/, "")} lang={lang} />
                  ))}
                {g.list.map((x) => (
                  <NumberRow
                    key={x.id}
                    name={x.title}
                    kind={isKind(x.field) ? DIRECTORY_IN[lang][x.field] : DIRECTORY_IN[lang].other}
                    line={[x.body, x.place].filter(Boolean).join(" · ") || null}
                    digits={x.contact}
                    lang={lang}
                    bill={x.field === "electricity"}
                  />
                ))}
              </ul>
            </div>
          </section>
        ))}

      {all.length === 0 && (
        <section className={pewe.section}>
          <div>
            <p className={pewe.text}>{t.empty}</p>
          </div>
        </section>
      )}

      <section className={`${pewe.section} ${n.part}`}>
        <div lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
          <h2 className={pewe.sectionTitle}>{t.missingTitle}</h2>
          <p className={pewe.text}>{t.missingLine}</p>
          <div className={p.headActions}>
            <a className={pewe.primary} href="/board/send?kind=directory">
              {t.send}
            </a>
          </div>
          <p className={pewe.text} style={{ marginTop: 18 }}>
            {t.office} <ContactLines contacts={office} text={`${GREETING}\n\nA number on the Pewe numbers page needs changing:`} />
          </p>
        </div>
      </section>
    </>
  );
}
