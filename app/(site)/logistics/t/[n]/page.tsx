import { notFound, permanentRedirect } from "next/navigation";
import { BY_N, topicHref } from "@/lib/logistics/hub";

/** A topic's short address (/logistics/t/24): sends you to its place on its page. */
export default async function TopicLink({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const num = /^[0-9]{1,3}$/.test(n) ? Number(n) : 0;
  if (!BY_N.has(num)) notFound();
  permanentRedirect(topicHref(num));
}
