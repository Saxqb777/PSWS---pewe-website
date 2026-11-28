import Link from "next/link";
import { SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";

const COLUMNS = [
  {
    title: "The Society",
    hinglish: "Society",
    links: [
      { href: "/about", label: "About & the committee" },
      { href: "/works", label: "Village Works" },
      { href: "/accounts", label: "Accounts" },
      { href: "/minutes", label: "Minutes of meetings" },
    ],
  },
  {
    title: "Give",
    hinglish: "Zakat aur madad",
    links: [
      { href: "/give", label: "Zakat & Give" },
      { href: "/give#how", label: "How to give" },
      { href: "/#zakat", label: "What Zakat pays for" },
    ],
  },
  {
    title: "Members",
    hinglish: "Members",
    links: [
      { href: "/members", label: "The members' portal" },
      { href: "/erp/login", label: "Sign in" },
      { href: "/erp", label: "The office" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-paper-2">
      <div className="jali-band" />

      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-start gap-4">
              <Seal size={58} />
              <div>
                <div className="display text-[20px] leading-tight">{SOCIETY.name}</div>
                <div className="marathi mt-1 text-[14.5px] text-ink-2">{SOCIETY.nameMarathi}</div>
                <div dir="rtl" lang="ur" className="mt-1 text-[15.5px] text-ink-2">
                  {SOCIETY.nameUrdu}
                </div>
              </div>
            </div>

            <address className="mt-6 not-italic text-[15px] leading-[1.78] text-ink-2">
              {SOCIETY.address.line1}, {SOCIETY.address.line2}
              <br />
              {SOCIETY.address.line3}, {SOCIETY.address.state} {SOCIETY.address.pin}
              <br />
              <a href={SOCIETY.phoneHref} className="num mt-1 inline-block hover:text-maroon">
                {SOCIETY.phone}
              </a>
            </address>

            <div className="mt-6">
              <Link
                href="/give"
                className="inline-block border border-maroon bg-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-maroon-dark"
              >
                Zakat &amp; Give
              </Link>
            </div>

            <dl className="mt-7 space-y-1.5 border-t border-rule pt-4">
              <div className="flex gap-3">
                <dt className="label w-40 shrink-0">Public Trust Reg.</dt>
                <dd className="num text-[14px] text-ink">{SOCIETY.registrationNo}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="label w-40 shrink-0">Society Reg.</dt>
                <dd className="num text-[14px] text-ink">{SOCIETY.societyRegNo}</dd>
              </div>
              <div className="flex gap-3">
                <dt className="label w-40 shrink-0">Established</dt>
                <dd className="num text-[14px] text-ink">{SOCIETY.foundedYear}</dd>
              </div>
            </dl>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="label label-brass border-b border-rule pb-2">{col.title}</h3>
              <p className="mt-2 text-[13.5px] italic text-ink-3">{col.hinglish}</p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href + l.label}>
                    <Link href={l.href} className="text-[15px] text-ink-2 hover:text-maroon">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-rule pt-6 text-[13.5px] text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SOCIETY.foundedYear}–2026 {SOCIETY.name}. Registered under the Maharashtra Public Trusts Act, 1950 and the Societies
            Registration Act.
          </p>
          <p className="num">{SOCIETY.website}</p>
        </div>
      </div>
    </footer>
  );
}
