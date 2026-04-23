import { GenomeWorkbench } from "@/components/GenomeWorkbench";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ record?: string }>;
}) {
  const params = await searchParams;

  return <GenomeWorkbench requestedRecordId={params.record ?? null} />;
}
