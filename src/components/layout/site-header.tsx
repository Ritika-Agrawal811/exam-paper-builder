import { FileText } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="border-b border-foreground/10">
      <Container className="flex h-16 items-center">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <FileText aria-hidden className="size-5" />
          {siteConfig.name}
        </Link>
      </Container>
    </header>
  );
}
