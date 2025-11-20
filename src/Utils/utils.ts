import { Document, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";

interface FormatMarkdownOptions {
  preserveInlineFormatting?: boolean;
}

/**
 * 🧩 Format Markdown into clean readable text for export
 */
export const formatMarkdown = (
  markdown: string,
  options: FormatMarkdownOptions = {}
): string => {
  const { preserveInlineFormatting = false } = options;
  let formatted = markdown;

  // Headings (# ... ######) -> remove hashes and uppercase the heading text
  formatted = formatted.replace(/^#{1,6}\s*(.*)$/gm, (_, p1: string) =>
    p1.toUpperCase()
  );

  // Links: [text](url) -> text (url)  (do this always)
  formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1 ($2)");

  // Lists -> bullets
  formatted = formatted.replace(/^[-*]\s+/gm, "• ");

  // Blockquotes
  formatted = formatted.replace(/^>\s?/gm, "❝ ");

  // Horizontal rules
  formatted = formatted.replace(/^---$/gm, "────────────────────");

  // If we DO NOT preserve inline formatting, strip inline tokens.
  if (!preserveInlineFormatting) {
    formatted = formatted
      .replace(/\*\*(.*?)\*\*/g, "$1") // bold
      .replace(/\*(.*?)\*/g, "$1") // italic
      .replace(/`([^`]+)`/g, "$1"); // inline code
  }

  // Normalize excessive blank lines
  formatted = formatted.replace(/\n{3,}/g, "\n\n");

  return formatted.trim();
};

/**
 * 🔹 Download Markdown as Plain Text (.txt)
 */
export const downloadMarkdownAsTxt = (
  markdown: string,
  filename: string = "document.txt"
): void => {
  const formatted = formatMarkdown(markdown, {
    preserveInlineFormatting: false,
  });
  const blob = new Blob([formatted], { type: "text/plain;charset=utf-8" });
  saveAs(blob, filename.endsWith(".txt") ? filename : filename + ".txt");
};

/**
 * 🔹 Download Markdown as PDF (.pdf)
 */
export const downloadMarkdownAsPdf = (
  markdown: string,
  filename: string = "document.pdf"
): void => {
  const formatted = formatMarkdown(markdown, {
    preserveInlineFormatting: false,
  });
  const lines = formatted.split("\n");

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4",
  });

  const margin = 40;
  const lineHeight = 18;
  const pageHeight = doc.internal.pageSize.height;
  let y = margin;

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(12);

  lines.forEach((line: string) => {
    if (!line.trim()) {
      y += lineHeight;
      return;
    }

    const split = doc.splitTextToSize(line, 520);
    if (y + split.length * lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(split, margin, y);
    y += split.length * lineHeight;
  });

  doc.save(filename.endsWith(".pdf") ? filename : filename + ".pdf");
};

/**
 * 🔹 Helper: Parse inline markdown (**bold**, *italic*) for DOCX
 */
function parseMarkdownInline(
  line: string,
  defaultSize: number = 22,
  forceBold: boolean = false
): TextRun[] {
  const runs: TextRun[] = [];
  let remaining = line;
  const regex = /(\*\*([^\*]+)\*\*|\*([^\*]+)\*)/;

  while (remaining.length > 0) {
    const match = remaining.match(regex);
    if (!match || match.index === undefined) {
      runs.push(
        new TextRun({
          text: remaining,
          size: defaultSize,
          font: "Calibri",
          bold: !!forceBold,
        })
      );
      break;
    }

    const index = match.index;
    if (index > 0) {
      runs.push(
        new TextRun({
          text: remaining.slice(0, index),
          size: defaultSize,
          font: "Calibri",
          bold: !!forceBold,
        })
      );
    }

    if (match[2]) {
      runs.push(
        new TextRun({
          text: match[2],
          bold: true,
          size: defaultSize,
          font: "Calibri",
        })
      );
    } else if (match[3]) {
      runs.push(
        new TextRun({
          text: match[3],
          italics: true,
          size: defaultSize,
          font: "Calibri",
        })
      );
    }

    remaining = remaining.slice(index + match[0].length);
  }

  return runs;
}

/**
 * 🔹 Download Markdown as DOCX (.docx)
 */
export const downloadMarkdownAsDocx = async (
  markdown: string,
  filename: string = "document.docx"
): Promise<void> => {
  const lines = markdown.split("\n");
  const children: Paragraph[] = [];

  lines.forEach((line: string) => {
    const trimmed = line.trimEnd();
    if (!trimmed) return;

    if (trimmed.startsWith("### ")) {
      children.push(
        new Paragraph({
          children: parseMarkdownInline(
            trimmed.replace(/^#{1,3}\s+/, ""),
            28,
            true
          ),
          spacing: { before: 400, after: 200 },
        })
      );
      return;
    }

    if (trimmed.startsWith("*** ")) {
      const content = trimmed.replace(/^\*\*\*\s+/, "");
      
      // First add space
      children.push(
        new Paragraph({
          children: [],
          spacing: { after: 300 },
        })
      );

      // Then add the actual text
      if (content) {
        children.push(
          new Paragraph({
            children: parseMarkdownInline(content, 24, true),
            spacing: { before: 100, after: 200 },
          })
        );
      }

      return;
    }

    if (trimmed.startsWith("**Date:**")) {
      children.push(
        new Paragraph({
          children: parseMarkdownInline(trimmed, 24),
          spacing: { after: 150 },
        })
      );
     
      children.push(new Paragraph({ children: [], spacing: { after: 150 } }));
      return;
    }

    if (trimmed.startsWith("**Doctor:**")) {
      children.push(
        new Paragraph({
          children: parseMarkdownInline(trimmed, 24),
          spacing: { after: 150 },
        })
      );
      
      children.push(new Paragraph({ children: [], spacing: { after: 150 } }));
      return;
    }

    if (/^\*\*.*:\*\*/.test(trimmed) || /^[A-Z][a-z]+:/.test(trimmed)) {
      children.push(
        new Paragraph({
          children: parseMarkdownInline(trimmed, 24),
          spacing: { before: 150, after: 150 },
        })
      );
      return;
    }

    const bulletMatch = line.match(/^(\s*)[-●•]\s+(.*)/);
    if (bulletMatch) {
      const indentSpaces = bulletMatch[1].length;
      const level = Math.floor(indentSpaces / 2);

      children.push(
        new Paragraph({
          children: parseMarkdownInline(bulletMatch[2], 24),
          numbering: { reference: "bulletList", level },
          spacing: { before: 100, after: 100 },
        })
      );
      return;
    }

    children.push(
      new Paragraph({
        children: parseMarkdownInline(trimmed, 24),
        spacing: { before: 150, after: 150 },
      })
    );
  });

  const doc = new Document({
    sections: [{ children }],
    numbering: {
      config: [
        {
          reference: "bulletList",
          levels: [
            {
              level: 0,
              format: "bullet",
              text: "•",
              alignment: "left",
              style: { paragraph: { indent: { left: 720, hanging: 360 } } },
            },
            {
              level: 1,
              format: "bullet",
              text: "◦",
              alignment: "left",
              style: { paragraph: { indent: { left: 1440, hanging: 360 } } },
            },
            {
              level: 2,
              format: "bullet",
              text: "▪",
              alignment: "left",
              style: { paragraph: { indent: { left: 2160, hanging: 360 } } },
            },
          ],
        },
      ],
    },
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, filename.endsWith(".docx") ? filename : filename + ".docx");
};

/**
 * 🔹 Convert Markdown to HTML for clipboard (preserves formatting for WYSIWYG editors)
 */
export const markdownToHtml = (markdown: string): string => {
  if (!markdown) return "";
  
  // Helper to escape HTML entities
  const escapeHtml = (text: string): string => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };
  
  // Process line by line to handle structure properly
  const lines = markdown.split("\n");
  const processedLines: string[] = [];
  let inList = false;
  let listType: "ul" | "ol" | null = null;
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    const trimmed = line.trim();
    
    // Skip empty lines (will be handled as paragraph breaks)
    if (!trimmed) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push("");
      continue;
    }
    
    // Headings (must check before other processing)
    if (trimmed.startsWith("###### ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h6>${escapeHtml(trimmed.substring(7))}</h6>`);
      continue;
    }
    if (trimmed.startsWith("##### ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h5>${escapeHtml(trimmed.substring(6))}</h5>`);
      continue;
    }
    if (trimmed.startsWith("#### ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h4>${escapeHtml(trimmed.substring(5))}</h4>`);
      continue;
    }
    if (trimmed.startsWith("### ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h3>${escapeHtml(trimmed.substring(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h2>${escapeHtml(trimmed.substring(3))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(`<h1>${escapeHtml(trimmed.substring(2))}</h1>`);
      continue;
    }
    
    // Horizontal rules
    if (trimmed === "---" || trimmed === "***") {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push("<hr>");
      continue;
    }
    
    // Blockquotes
    if (trimmed.startsWith("> ")) {
      if (inList) {
        processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
        inList = false;
        listType = null;
      }
      processedLines.push(
        `<blockquote>${escapeHtml(trimmed.substring(2))}</blockquote>`
      );
      continue;
    }
    
    // Lists
    const unorderedMatch = trimmed.match(/^[-*]\s+(.+)$/);
    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    
    if (unorderedMatch) {
      if (!inList || listType !== "ul") {
        if (inList && listType === "ol") {
          processedLines.push("</ol>");
        }
        processedLines.push("<ul>");
        inList = true;
        listType = "ul";
      }
      // Process inline formatting in list item
      let itemText = unorderedMatch[1];
      itemText = itemText.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      itemText = itemText.replace(/__([^_]+)__/g, "<strong>$1</strong>");
      itemText = itemText.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      itemText = itemText.replace(/_([^_]+)_/g, "<em>$1</em>");
      processedLines.push(`<li>${itemText}</li>`);
      continue;
    }
    
    if (orderedMatch) {
      if (!inList || listType !== "ol") {
        if (inList && listType === "ul") {
          processedLines.push("</ul>");
        }
        processedLines.push("<ol>");
        inList = true;
        listType = "ol";
      }
      // Process inline formatting in list item
      let itemText = orderedMatch[1];
      itemText = itemText.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      itemText = itemText.replace(/__([^_]+)__/g, "<strong>$1</strong>");
      itemText = itemText.replace(/\*([^*]+)\*/g, "<em>$1</em>");
      itemText = itemText.replace(/_([^_]+)_/g, "<em>$1</em>");
      processedLines.push(`<li>${itemText}</li>`);
      continue;
    }
    
    // Regular paragraph line
    if (inList) {
      processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
      inList = false;
      listType = null;
    }
    
    // Process inline formatting
    let processedLine = line;
    
    // Use unique placeholders that won't conflict with markdown syntax
    // Use a pattern without underscores/asterisks that's very unlikely to appear in actual text
    const boldPlaceholders: string[] = [];
    const placeholderPrefix = "{{BOLD";
    const placeholderSuffix = "}}";

    // Links [text](url) - process first
    processedLine = processedLine.replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2">$1</a>'
    );

    // Bold (**text** or __text__) - process first with placeholders
    processedLine = processedLine.replace(/\*\*([^*]+)\*\*/g, (match, text) => {
      const id = `${placeholderPrefix}${boldPlaceholders.length}${placeholderSuffix}`;
      boldPlaceholders.push(`<strong>${text}</strong>`);
      return id;
    });
    processedLine = processedLine.replace(/__([^_]+)__/g, (match, text) => {
      // Only match if it's not already a placeholder
      if (!match.includes(placeholderPrefix)) {
        const id = `${placeholderPrefix}${boldPlaceholders.length}${placeholderSuffix}`;
      boldPlaceholders.push(`<strong>${text}</strong>`);
      return id;
      }
      return match;
    });
    
    // Italic (*text* or _text_) - process after bold placeholders are set
    // For asterisk: match single * but not ** (which is already processed)
    processedLine = processedLine.replace(/\*([^*]+)\*/g, (match, text) => {
      // Skip if this is part of a placeholder
      if (match.includes(placeholderPrefix)) {
        return match;
      }
      return `<em>${text}</em>`;
    });

    // For underscore: match single _ but not __ (which is already processed)
    processedLine = processedLine.replace(/_([^_]+)_/g, (match, text) => {
      // Skip if it's part of a placeholder
      if (match.includes(placeholderPrefix)) {
        return match;
      }
      return `<em>${text}</em>`;
    });
    
    // Restore bold placeholders
    boldPlaceholders.forEach((bold, index) => {
      const placeholder = `${placeholderPrefix}${index}${placeholderSuffix}`;
      // Escape special regex characters in placeholder
      const escapedPlaceholder = placeholder.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );
      processedLine = processedLine.replace(
        new RegExp(escapedPlaceholder, "g"),
        bold
      );
    });
    
    // Inline code
    processedLine = processedLine.replace(/`([^`]+)`/g, "<code>$1</code>");
    
    processedLines.push(processedLine);
  }
  
  // Close any open list
  if (inList) {
    processedLines.push(listType === "ul" ? "</ul>" : "</ol>");
  }
  
  // Join lines and wrap in paragraphs
  let html = processedLines.join("\n");

  // Safety check: remove any unreplaced placeholders (shouldn't happen, but just in case)
  html = html.replace(/\{\{BOLD\d+\}\}/g, "");
  
  // Split by double newlines to create paragraphs
  const paragraphs = html.split(/\n\n+/);
  html = paragraphs
    .map((para) => {
    const trimmed = para.trim();
      if (!trimmed) return "";
    
    // If already a block element, don't wrap
    if (/^<(h[1-6]|ul|ol|blockquote|pre|hr|li)/.test(trimmed)) {
      return trimmed;
    }
    
    // Convert single newlines to <br> and wrap in <p>
      return "<p>" + trimmed.replace(/\n/g, "<br>") + "</p>";
    })
    .filter((p) => p)
    .join("\n");
  
  return html;
};

/**
 * 🔹 Copy text to clipboard with HTML format for WYSIWYG editors
 */
export const copyToClipboardWithFormatting = async (
  text: string,
  html?: string
): Promise<void> => {
  const htmlContent = html || markdownToHtml(text);
  
  // Create ClipboardItem with both text/plain and text/html
  const clipboardItem = new ClipboardItem({
    "text/plain": new Blob([text], { type: "text/plain" }),
    "text/html": new Blob([htmlContent], { type: "text/html" }),
  });
  
  await navigator.clipboard.write([clipboardItem]);
};

/**
 * 🔹 Truncate text with ellipsis if it exceeds the max length
 * @param text - The text to truncate
 * @param maxLength - Maximum length before truncation (default: 24)
 * @returns Truncated text with "..." if needed
 */
export const truncateText = (text: string | null | undefined, maxLength: number = 24): string => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};

/**
 * 🔹 Common helper function to copy markdown/HTML content to clipboard
 * Normalizes the output to prevent extra newlines
 */
export const copyMarkdownContent = async (
  markdownText: string,
  options?: {
    isPlainText?: boolean;
    customHtml?: string;
  }
): Promise<void> => {
  try {
    // Normalize the text - remove trailing newlines and excessive blank lines
    let normalizedText = markdownText.trim();
    // Replace 2+ consecutive newlines with just 1 newline (no blank lines)
    normalizedText = normalizedText.replace(/\n{2,}/g, "\n");
    // Remove any trailing newlines
    normalizedText = normalizedText.replace(/\n+$/, "");

    let htmlContent: string;

    if (options?.isPlainText) {
      // For plain text (like transcription), wrap in pre tag
      htmlContent = `<pre style="white-space: pre-wrap; font-family: inherit;">${normalizedText
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")}</pre>`;
    } else if (options?.customHtml) {
      // Use custom HTML if provided
      htmlContent = options.customHtml;
    } else {
      // Convert markdown to HTML
      htmlContent = markdownToHtml(normalizedText);
    }

    await copyToClipboardWithFormatting(normalizedText, htmlContent);
  } catch (error) {
    // Fallback to plain text if HTML copy fails
    try {
      await navigator.clipboard.writeText(markdownText.trim());
    } catch (err) {
      throw new Error("Failed to copy to clipboard");
    }
  }
};
