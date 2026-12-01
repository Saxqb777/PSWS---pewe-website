import { notFound } from "next/navigation";
import { ModelViewer } from "@/components/pewe/model-viewer";

export const dynamic = "force-dynamic";

/** A model on a turntable, for checking by eye. Only where MODEL_VIEWER=1 is set: never on the live site. */
export default async function ModelPage({
  searchParams,
}: {
  searchParams: Promise<{ az?: string; el?: string; dist?: string; night?: string; model?: string }>;
}) {
  if (process.env.MODEL_VIEWER !== "1") notFound();
  const sp = await searchParams;
  const n = (v: string | undefined, d: number) => (v !== undefined && Number.isFinite(Number(v)) ? Number(v) : d);
  return (
    <ModelViewer
      az={n(sp.az, 35)}
      el={n(sp.el, 14)}
      dist={n(sp.dist, 22)}
      night={Math.min(1, Math.max(0, n(sp.night, 0)))}
      model={sp.model === "stop" ? "stop" : "bus"}
    />
  );
}
