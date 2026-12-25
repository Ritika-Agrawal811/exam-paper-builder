import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WorkspaceSkeleton } from "@/features/paper/workspace/workspace-skeleton";
import { SavedPaper } from "@/features/library/saved-paper";
import { startingPapers } from "@/features/library/papers";
import { Container } from "@/components/ui/container";
import { classes, findClass } from "@/config/classes";

type PageParams = PageProps<"/class/[classId]/[paperId]">;

/** Papers added later are rendered on demand. */
export function generateStaticParams() {
  return classes.flatMap((examClass) =>
    startingPapers(examClass).map(({ id }) => ({
      classId: examClass.id,
      paperId: id,
    })),
  );
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { classId } = await params;
  return { title: findClass(classId)?.title };
}

export default function PaperPage({ params }: PageParams) {
  return (
    <Container className="py-8 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All papers
      </Link>
      {/* params differs per URL, so read it inside Suspense to keep navigation instant. */}
      <Suspense fallback={<WorkspaceSkeleton />}>
        <PaperContent params={params} />
      </Suspense>
    </Container>
  );
}

async function PaperContent({ params }: Pick<PageParams, "params">) {
  const { classId, paperId } = await params;
  const examClass = findClass(classId);

  if (!examClass || examClass.exams.length === 0) notFound();

  return <SavedPaper examClass={examClass} paperId={paperId} />;
}
