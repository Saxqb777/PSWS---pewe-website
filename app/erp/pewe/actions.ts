"use server";

import { redirect } from "next/navigation";
import { endReaderSession } from "@/lib/erp/readers";

/** A member signs out of the Pewe account on this phone. */
export async function signOutReader() {
  await endReaderSession();
  redirect("/erp/pewe?out=1");
}
