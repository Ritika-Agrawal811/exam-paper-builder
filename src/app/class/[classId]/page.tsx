import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WorkspaceSkeleton } from "@/features/paper/workspace/workspace-skeleton";
import { PaperWorkspace } from "@/features/paper/workspace/paper-workspace";
import { Container } from "@/components/ui/container";
import { classes, findClass } from "@/config/classes";

export function generateStaticParams() {
  return classes.map(({ id }) => ({ classId: id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/class/[classId]">): Promise<Metadata> {
  const { classId } = await params;
  return { title: findClass(classId)?.title };
}

export default function ClassPage({ params }: PageProps<"/class/[classId]">) {
  return (
    <Container className="py-8 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground/70 hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All classes
      </Link>
      {/* params differs per URL, so read it inside Suspense to keep navigation instant. */}
      <Suspense fallback={<WorkspaceSkeleton />}>
        <ClassContent params={params} />
      </Suspense>
    </Container>
  );
}

async function ClassContent({
  params,
}: Pick<PageProps<"/class/[classId]">, "params">) {
  const { classId } = await params;
  const examClass = findClass(classId);

  if (!examClass) notFound();

  return (
    <>
      <h1 className="mt-4 mb-6 text-2xl font-bold tracking-tight sm:text-3xl">
        {examClass.title}
      </h1>
      {/* The key resets tab and menu state when switching between classes. */}
      <PaperWorkspace
        key={examClass.id}
        classId={examClass.id}
        classNumeral={examClass.numeral}
      />
    </>
  );
}
