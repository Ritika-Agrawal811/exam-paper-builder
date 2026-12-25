"use client";

import { useState } from "react";

import { Tabs } from "@/components/ui/tabs";
import {
  categories,
  classes,
  findClass,
  type CategoryId,
} from "@/config/classes";
import { ClassPapers } from "@/features/library/class-papers";
import { useIsBrowser } from "@/lib/saved-state";

/** Every class's papers, by class and then by kind of exam. */
export function PaperLibrary() {
  const [classId, setClassId] = useState(classes[0].id);
  const [category, setCategory] = useState<CategoryId>("unit");
  const isBrowser = useIsBrowser();
  const examClass = findClass(classId)!;

  return (
    <div className="mt-10 w-full text-left">
      <Tabs
        label="Class"
        items={classes.map(({ id, title }) => ({ id, label: title }))}
        active={classId}
        onSelect={setClassId}
        controls="paper-list"
        className="flex justify-center gap-1 border-b border-foreground/10 pb-3"
        tabClassName="cursor-pointer rounded-md px-3 py-2 text-sm font-medium text-foreground/70 hover:bg-foreground/5 aria-selected:bg-foreground aria-selected:text-background sm:px-5 sm:text-base"
      />

      <div id="paper-list" role="tabpanel" aria-label={examClass.title}>
        {examClass.exams.length === 0 ? (
          <p className="py-16 text-center text-foreground/60">Coming soon</p>
        ) : (
          <>
            <Tabs
              label="Kind of exam"
              items={categories}
              active={category}
              onSelect={setCategory}
              controls="paper-table"
              className="mt-4 flex gap-4 border-b border-foreground/10"
              tabClassName="-mb-px cursor-pointer border-b-2 border-transparent px-1 py-2 text-sm font-medium text-foreground/60 hover:text-foreground aria-selected:border-foreground aria-selected:text-foreground"
            />
            {/* The list is saved in the browser, so it cannot be prerendered. */}
            {isBrowser && (
              <ClassPapers
                key={classId}
                examClass={examClass}
                category={category}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
