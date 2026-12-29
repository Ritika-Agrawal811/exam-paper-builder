"use server";

import { mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { exams, findClass, type ExamId } from "@/config/classes";
import { toFileName } from "@/features/paper/export/file-name";
import type {
  PaperFile,
  StoredPaperFile,
} from "@/features/paper/files/paper-file";

// These can be called by anyone who can reach the server, so every value that
// ends up in a path is checked.

function classFolder(classId: string) {
  if (!findClass(classId)) throw new Error("Unknown class");
  return path.join(process.cwd(), "saved-paper", `class-${classId}`);
}

function examFolder(classId: string, examId: ExamId) {
  if (!Object.hasOwn(exams, examId)) throw new Error("Unknown exam");
  return path.join(classFolder(classId), exams[examId].folder);
}

async function jsonNames(folder: string) {
  try {
    const names = await readdir(folder);
    return names.filter((name) => name.endsWith(".json"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/** Null when there is no such file; "unreadable" when it is not a paper. */
async function readPaper(filePath: string) {
  let text: string;
  try {
    text = await readFile(filePath, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
  try {
    const paper = JSON.parse(text) as PaperFile;
    return paper.version === 1 && paper.paperId && paper.content
      ? paper
      : "unreadable";
  } catch {
    return "unreadable";
  }
}

/** A class's saved papers, one for each, the latest saved if there are copies. */
export async function listPaperFiles(
  classId: string,
): Promise<StoredPaperFile[]> {
  const papers = new Map<string, StoredPaperFile>();

  for (const examId of Object.keys(exams) as ExamId[]) {
    const folder = examFolder(classId, examId);
    for (const name of await jsonNames(folder)) {
      const paper = await readPaper(path.join(folder, name));
      if (!paper || paper === "unreadable") continue;
      const other = papers.get(paper.paperId);
      if (other && other.savedAt > paper.savedAt) continue;
      // The folder, not the text inside, says where the paper belongs.
      papers.set(paper.paperId, {
        ...paper,
        classId,
        examId,
        storedAs: name.slice(0, -".json".length),
      });
    }
  }

  return [...papers.values()];
}

/**
 * Writes a paper under its download name. `previousName` is the file it was in,
 * which is removed if the paper has since been renamed.
 */
export async function savePaperFile(
  paper: PaperFile,
  downloadName: string,
  previousName: string,
): Promise<{ storedAs: string; path: string } | { error: string }> {
  const storedAs = toFileName(downloadName);
  if (!storedAs || storedAs.startsWith(".")) {
    return { error: "Rename the paper before saving it." };
  }

  const folder = examFolder(paper.classId, paper.examId);
  const target = path.join(folder, `${storedAs}.json`);
  const existing = await readPaper(target);
  if (existing === "unreadable" || (existing && existing.paperId !== paper.paperId)) {
    return {
      error: `${storedAs}.json already holds something else. Rename this paper.`,
    };
  }

  await mkdir(folder, { recursive: true });

  const previous = toFileName(previousName);
  const oldPath = path.join(folder, `${previous}.json`);
  const old = previous && previous !== storedAs && (await readPaper(oldPath));
  const isOwnOld = old && old !== "unreadable" && old.paperId === paper.paperId;
  // "A.json" and "a.json" can be one file, so a change of case is a rename.
  const isCaseOnly = previous.toLowerCase() === storedAs.toLowerCase();
  if (isOwnOld && isCaseOnly) await rename(oldPath, target);

  // Written aside first, so that a failure cannot leave half a file.
  const temporary = `${target}.tmp`;
  await writeFile(temporary, `${JSON.stringify(paper, null, 2)}\n`);
  await rename(temporary, target);
  if (isOwnOld && !isCaseOnly) await unlink(oldPath);

  return { storedAs, path: path.relative(process.cwd(), target) };
}

/** Removes every file of a deleted paper. */
export async function deletePaperFiles(classId: string, paperId: string) {
  for (const examId of Object.keys(exams) as ExamId[]) {
    const folder = examFolder(classId, examId);
    for (const name of await jsonNames(folder)) {
      const filePath = path.join(folder, name);
      const paper = await readPaper(filePath);
      if (paper && paper !== "unreadable" && paper.paperId === paperId) {
        await unlink(filePath);
      }
    }
  }
}
