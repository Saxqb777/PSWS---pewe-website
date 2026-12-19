import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { getRequest } from "@/lib/erp/data";
import { toId } from "@/lib/erp/form-state";

/** A family's request lives on the family's page: a line in the history opens it there. */
export default async function FamilyRequestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const id = toId((await params).id);
  const r = id ? await getRequest(id) : null;
  if (!r) notFound();
  redirect(`/erp/families/${r.family_id}`);
}
