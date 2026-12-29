import { useCallback, useEffect, useState } from "react";

import { listPaperFiles } from "@/features/paper/files/actions";
import type { StoredPaperFile } from "@/features/paper/files/paper-file";

/** A class's saved files. `files` is null until they have been read. */
export function usePaperFiles(classId: string) {
  const [result, setResult] = useState<{
    classId: string;
    files: StoredPaperFile[];
    failed: boolean;
  } | null>(null);

  const reload = useCallback(
    () =>
      listPaperFiles(classId).then(
        (files) => setResult({ classId, files, failed: false }),
        (error) => {
          console.error(error);
          setResult({ classId, files: [], failed: true });
        },
      ),
    [classId],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const current = result?.classId === classId ? result : null;
  return {
    files: current?.files ?? null,
    failed: current?.failed ?? false,
    reload,
  };
}
