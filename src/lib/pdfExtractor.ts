import * as pdfjsLib from 'pdfjs-dist';
// Bundle the pdf.js worker locally with Vite so extraction works offline & without CDN failures
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedPdfContent {
  text: string;
  pageCount: number;
}

/**
 * Extracts plain text from a PDF File directly in the browser using pdf.js.
 */
export async function extractTextFromPdf(
  file: File,
  onProgress?: (percent: number, message: string) => void,
): Promise<ExtractedPdfContent> {
  onProgress?.(10, 'Reading PDF bytes...');
  const arrayBuffer = await file.arrayBuffer();

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  const pageTexts: string[] = [];

  for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
    const pct = 15 + Math.round((pageNum / pageCount) * 60);
    onProgress?.(pct, `Extracting text from page ${pageNum} of ${pageCount}...`);

    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const lines = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (lines.length > 0) {
      pageTexts.push(lines);
    }
  }

  const combinedText = pageTexts.join('\n\n').trim();

  if (!combinedText) {
    throw new Error(
      'No selectable text was found in this PDF. It may be a scanned image-only document.',
    );
  }

  onProgress?.(80, 'Text extraction complete.');
  return { text: combinedText, pageCount };
}
