import {
  exams,
  formatFor,
  type ExamClass,
  type ExamId,
} from "@/config/classes";
import { paperFormats } from "@/features/paper/model/formats";
import { toFileName } from "@/features/paper/export/file-name";
import type { PaperFile } from "@/features/paper/files/paper-file";

/** A paper in a class's list. Its contents are saved under its own key. */
export type PaperEntry = {
  id: string;
  name: string;
  examId: ExamId;
  /** What a new paper's letterhead calls the exam. */
  examName: string;
};

/** The list entry of a paper known from its saved file. */
export const toEntry = (file: PaperFile): PaperEntry => ({
  id: file.paperId,
  name: file.name,
  examId: file.examId,
  examName: file.examName,
});

/** The papers every class starts with, one per exam. */
export const startingPapers = (examClass: ExamClass): PaperEntry[] =>
  examClass.exams.map((examId) => ({
    id: examId,
    name: exams[examId].title,
    examId,
    examName:
      formatFor(examClass, examId) === "main"
        ? exams[examId].examName
        : paperFormats[formatFor(examClass, examId)].letterhead.examName,
  }));

/** A paper's file name until it is given another, such as "9th-class-unit-test". */
export const defaultFileName = (classTitle: string, paperName: string) =>
  toFileName(`${classTitle} ${paperName}`).toLowerCase();

export const paperListKey = (classId: string) =>
  `exam-paper:v1:papers:${classId}`;

/**
 * Where a paper's unsaved work is kept in the browser. The first half yearly paper keeps the key from
 * before there were several papers, so that earlier work is still there.
 */
export function paperStorageKey(classId: string, paperId: string) {
  const classKey = `exam-paper:v1:${classId}`;
  return paperId === "half-yearly" ? classKey : `${classKey}:${paperId}`;
}
