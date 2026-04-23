import { notFound } from "next/navigation";
import { LearnPageArticle } from "@/components/LearnPageArticle";
import { learnPageMap, learnPages } from "@/lib/content/learn";

export function generateStaticParams() {
  return learnPages.map((page) => ({
    slug: page.slug,
  }));
}

export default async function LearnDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = learnPageMap.get(slug);

  if (!page) {
    notFound();
  }

  return <LearnPageArticle page={page} />;
}
