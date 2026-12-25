import { useEffect, useState } from "react";
import { createPortal, flushSync } from "react-dom";

import type { PaperData } from "@/features/paper/model/paper";
import { Paper } from "@/features/paper/preview/paper";
import { marginMm } from "@/features/paper/model/paper-style";

/**
 * A full size copy of the paper that exists only while printing, so that
 * "Save as PDF" (from the Download menu or the browser) gets just the paper.
 */
export function PrintPaper({
  fileName,
  ...paper
}: PaperData & { fileName: string }) {
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    let pageTitle = "";

    function start() {
      // The browser suggests the page title as the PDF's file name.
      pageTitle = document.title;
      document.title = fileName;
      // The copy must be on the page before the browser captures it.
      flushSync(() => setIsPrinting(true));
    }
    function end() {
      document.title = pageTitle;
      setIsPrinting(false);
    }

    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, [fileName]);

  if (!isPrinting) return null;

  const top = marginMm(paper.paperStyle, "top");
  const bottom = marginMm(paper.paperStyle, "bottom");

  return createPortal(
    <div id="print-root">
      {/*
        With no page margin the browser has no room for its own header and
        footer (date, title, address and page number).
      */}
      <style>{`@page { size: A4; margin: 0; }`}</style>
      {/* The margins instead: a table repeats its head and foot on every page. */}
      <table className="w-[210mm] border-collapse">
        <thead>
          <tr>
            <td className="p-0" style={{ height: `${top}mm` }} />
          </tr>
        </thead>
        <tfoot>
          <tr>
            <td className="p-0" style={{ height: `${bottom}mm` }} />
          </tr>
        </tfoot>
        <tbody>
          <tr>
            <td className="p-0 align-top">
              <Paper {...paper} forPrint />
            </td>
          </tr>
        </tbody>
      </table>
    </div>,
    document.body,
  );
}
