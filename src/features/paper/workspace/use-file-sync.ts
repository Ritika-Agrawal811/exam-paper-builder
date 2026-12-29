import { useEffect, useState } from "react";

import { savePaperFile } from "@/features/paper/files/actions";
import { syncedKey } from "@/features/paper/files/draft";
import {
  fingerprint,
  type PaperContent,
  type PaperIdentity,
  type StoredPaperFile,
} from "@/features/paper/files/paper-file";
import { writeText } from "@/lib/saved-state";

type FileSyncOptions = {
  storageKey: string;
  identity: PaperIdentity;
  content: PaperContent;
  downloadName: string;
  file: StoredPaperFile | null;
  /** What openDraft found the browser and the file agreed on. */
  initialSynced: string;
};

/** Saves the paper to its file and tracks whether the two match. */
export function useFileSync({
  storageKey,
  identity,
  content,
  downloadName,
  file,
  initialSynced,
}: FileSyncOptions) {
  const [synced, setSynced] = useState(initialSynced);
  const [storedAs, setStoredAs] = useState(file?.storedAs ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (synced) writeText(syncedKey(storageKey), synced);
  }, [storageKey, synced]);

  async function save() {
    setIsSaving(true);
    setMessage("");
    try {
      const result = await savePaperFile(
        { ...identity, version: 1, savedAt: new Date().toISOString(), content },
        downloadName,
        storedAs,
      );
      if ("error" in result) {
        setMessage(result.error);
      } else {
        setStoredAs(result.storedAs);
        setSynced(fingerprint(content));
        setMessage(`Saved to ${result.path}`);
      }
    } catch (error) {
      console.error(error);
      setMessage("The file could not be saved. Is the app still running?");
    }
    setIsSaving(false);
  }

  const isSaved = synced === fingerprint(content);

  return {
    save,
    isSaving,
    isSaved,
    message: message.startsWith("Saved to") && !isSaved ? "" : message,
    /** Call when the file's content has been taken into the editor. */
    accept: setSynced,
  };
}
