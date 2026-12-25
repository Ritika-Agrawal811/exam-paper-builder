import { FilePenLine } from "lucide-react";

import { ClassCardGrid } from "@/components/landing/class-card-grid";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export function Hero() {
  return (
    <section className="flex flex-1 items-center py-16 sm:py-24">
      <Container className="flex flex-col items-center text-center">
        <FilePenLine aria-hidden className="mb-6 size-12 sm:size-14" />
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Create your exam paper
        </h1>
        <p className="mt-4 max-w-xl text-pretty text-base text-foreground/70 sm:text-lg">
          {siteConfig.description}
        </p>
        <ClassCardGrid />
      </Container>
    </section>
  );
}
