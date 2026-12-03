import type { Metadata } from "next";
import { SOCIETY } from "@/lib/site";
import { Door } from "@/components/site/door";
import { RequestForm } from "@/components/site/request-form";
import pewe from "@/components/pewe/pewe.module.css";
import d from "@/components/site/door.module.css";

export const metadata: Metadata = {
  title: "Ask for help · Pewe Social Welfare Society",
  description: "Anyone in Pewe can ask the Society for help: medical, education, a monthly stipend, livelihood, an emergency. The office rings back.",
  robots: { index: false, follow: false },
};

/** The request page: anyone in the village asks the office for help, with no login. */
export default async function RequestPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const sent = (await searchParams).sent === "1";
  return (
    <Door
      eyebrow="Ask for help · Madad ke liye likhiye"
      title={
        <>
          Tell the office <em>what you need.</em>
        </>
      }
      plate={
        sent ? (
          <div>
            <p className={d.banner}>
              <b>Received.</b> The office will ring you within a few days. Nothing you wrote is shown anywhere.
            </p>
            <p className={d.small}>
              Urgent? Call the office: <a href={SOCIETY.phoneHref}>{SOCIETY.phone}</a>.
            </p>
            <p className={d.small}>
              <a href="/request">Write another request</a> · <a href="/">Back to the front page</a>
            </p>
          </div>
        ) : (
          <RequestForm />
        )
      }
    >
      <p className={pewe.text}>
        Anyone can write in: for yourself, or for someone who cannot. No login, no form to collect. The office rings
        back.
      </p>
      <dl className={pewe.facts}>
        <div>
          <dt>Helps with</dt>
          <dd>
            A hospital bill, school or college fees, a monthly stipend for a household with no earner, a start to earn
            a living, or a sudden blow.
          </dd>
        </div>
        <div>
          <dt>What happens next</dt>
          <dd>
            The office rings the number you give and asks what it needs to; the Zakat committee decides. The money
            goes straight to the hospital, the college or the school, never into anyone&rsquo;s hand.
          </dd>
        </div>
        <div>
          <dt>Papers that help</dt>
          <dd>The fee letter or the hospital bill, the 7/12 extract, Aadhaar. A photo of each from the phone.</dd>
        </div>
        <div>
          <dt>Who sees this</dt>
          <dd>Only the office. No name, no story and no amount is ever put on the website.</dd>
        </div>
      </dl>
      <p className={d.small}>
        Or call the office: <a href={SOCIETY.phoneHref}>{SOCIETY.phone}</a>.
      </p>
    </Door>
  );
}
