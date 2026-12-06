import "server-only";
import { cookies } from "next/headers";
import { digestsMatch } from "@/lib/gate";
import { PREVIEW_COOKIE, expectedPreviewDigest, isPublicLaunch } from "@/lib/preview";

/** Until launch, the front page and the 3D village show only to those holding the preview key. */
export async function canSeePreview(): Promise<boolean> {
  if (isPublicLaunch()) return true;
  const jar = await cookies();
  const have = jar.get(PREVIEW_COOKIE)?.value ?? "";
  return !!have && digestsMatch(have, await expectedPreviewDigest());
}
