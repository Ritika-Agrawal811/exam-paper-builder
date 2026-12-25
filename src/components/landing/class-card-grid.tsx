import Link from "next/link";

import { ClassCard } from "@/components/landing/class-card";
import { classes } from "@/config/classes";

export function ClassCardGrid() {
  return (
    <ul className="mt-10 grid w-full max-w-sm grid-cols-2 gap-4 sm:mt-12 sm:max-w-md sm:gap-6 md:max-w-none md:grid-cols-4">
      {classes.map(({ id, title }) => (
        <li key={id}>
          <Link
            href={`/class/${id}`}
            className="block transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <ClassCard title={title} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
