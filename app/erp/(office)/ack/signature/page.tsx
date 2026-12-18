import { requireUser } from "@/lib/erp/auth";
import { hasSignature } from "@/lib/erp/ack";
import { SignaturePad } from "@/components/erp/signature-pad";
import { PageHead } from "@/components/erp/ui";
import { saveSignatureAction } from "../actions";

export const metadata = { title: "My signature" };
export const dynamic = "force-dynamic";

/** Draw your signature once; it goes on each letter you sign, with the time you signed. */
export default async function SignaturePage() {
  const u = await requireUser();
  const has = await hasSignature(u.id);
  return (
    <>
      <PageHead
        title="My signature"
        sub="Draw it once, the way you sign on paper, or upload a photo of it signed on white paper. It goes only on letters you yourself sign, with the date and time you signed. You can change it any time."
        back={{ href: "/erp/ack", label: "Acknowledgement" }}
      />
      <div style={{ marginTop: 18 }}>
        <SignaturePad save={saveSignatureAction} existing={has ? `/erp/signature/${u.id}?v=${Date.now()}` : null} />
      </div>
    </>
  );
}
