import { EMERGENCY, SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";
import { ContactLines } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import pewe from "@/components/pewe/pewe.module.css";

/** The front page's footer, pointing at the pages. */
export function SiteFooter() {
  return (
    <footer className={pewe.footer}>
      <div className={pewe.footerInner}>
        <div>
          <div className={pewe.footerId}>
            <Seal size={56} />
            <div>
              <p className={pewe.footerName}>{SOCIETY.name}</p>
              <p className={pewe.footerAlt}>{SOCIETY.nameMarathi}</p>
              <p className={pewe.footerAlt} dir="rtl" lang="ur">
                {SOCIETY.nameUrdu}
              </p>
            </div>
          </div>
          <p className={pewe.footerSmall}>
            {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
            <br />
            <ContactLines contacts={officeContacts()} />
          </p>
          <p className={pewe.footerSmall}>
            <b>Emergency:</b>{" "}
            {EMERGENCY.map((x, i) => (
              <span key={x.number}>
                {i > 0 && " · "}
                {x.name} <a href={`tel:${x.number}`}>{x.number}</a>
              </span>
            ))}
          </p>
          <p className={pewe.footerSmall}>
            Public Trust Reg. {SOCIETY.registrationNo} · Society Reg. {SOCIETY.societyRegNo} · Est. {SOCIETY.foundedYear}
          </p>
        </div>
        <nav className={pewe.footerCols} aria-label="More">
          <div>
            <p className={pewe.footerHead}>
              Pewe today <span>Aaj Pewe mein</span>
            </p>
            <a href="/#today">Namaz and the bus</a>
            <a href="/#today">The map and the office</a>
            <a href="/#latest">Notices</a>
            <a href="/board">The Pewe board</a>
            <a href="/board/send">Send a post</a>
            <a href="/news">News and the papers</a>
            <a href="/calendar">Calendar and holidays</a>
            <a href="/rates">Rates: money, gold, fuel</a>
            <a href="/cricket">Cricket</a>
          </div>
          <div>
            <p className={pewe.footerHead}>
              Take part <span>Saath dijiye</span>
            </p>
            <a href="/request">Ask for help</a>
            <a href="/give">Zakat &amp; Donation</a>
            <a href="/give#how">Bank details and UPI</a>
            <a href="/members">The members&rsquo; portal</a>
            <a href="/erp/login">Sign in</a>
          </div>
          <div>
            <p className={pewe.footerHead}>
              The Society <span>Society</span>
            </p>
            <a href="/">Pewe, the front page</a>
            <a href="/about">Who we are</a>
            <a href="/about#committee">The committee</a>
            <a href="/works">Our work</a>
            <a href="/accounts">Accounts</a>
            <a href="/minutes">Minutes</a>
          </div>
        </nav>
      </div>
    </footer>
  );
}
