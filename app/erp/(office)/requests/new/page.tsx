import { requireUser } from "@/lib/erp/auth";
import { EnquiryForm } from "@/components/erp/enquiry-form";
import { PageHead } from "@/components/erp/ui";

export const metadata = { title: "Add a request" };

/** A request that came on WhatsApp or at the door, typed in by the office. */
export default async function NewRequestPage() {
  await requireUser("editor");
  return (
    <>
      <PageHead
        title="Add a request"
        sub="The same boxes as the website. Who it is for, who wrote in, what for, and who is to be paid as on the letter."
        back={{ href: "/erp/requests", label: "Requests" }}
      />
      <EnquiryForm />
    </>
  );
}
