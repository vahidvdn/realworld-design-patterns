// Every block class implements every operation itself
export interface BadBlock {
  toHtml(): string;
  toMarkdown(): string;
  toSearchText(): string;
  // New feature: export to PDF. Has to be added to EVERY block class...
  toPdf?(): string;
}

export class BadHeading implements BadBlock {
  constructor(readonly text: string) {}

  toHtml() {
    return `<h1>${this.text}</h1>`;
  }

  toMarkdown() {
    return `# ${this.text}`;
  }

  toSearchText() {
    return this.text;
  }

  toPdf() {
    return `[PDF heading, 24pt] ${this.text}`; // ✏️ edited
  }
}

export class BadParagraph implements BadBlock {
  constructor(readonly text: string) {}

  toHtml() {
    return `<p>${this.text}</p>`;
  }

  toMarkdown() {
    return this.text;
  }

  toSearchText() {
    return this.text;
  }

  toPdf() {
    return `[PDF text, 12pt] ${this.text}`; // ✏️ edited
  }
}

export class BadImage implements BadBlock {
  constructor(
    readonly src: string,
    readonly alt: string,
  ) {}

  toHtml() {
    return `<img src="${this.src}" alt="${this.alt}">`;
  }

  toMarkdown() {
    return `![${this.alt}](${this.src})`;
  }

  toSearchText() {
    return this.alt;
  }

  // ❌ toPdf() was forgotten here
}

export class BadExportService {
  export(blocks: BadBlock[], format: "html" | "markdown" | "pdf"): string[] {
    const lines: string[] = [];
    for (const block of blocks) {
      const line =
        format === "html"
          ? block.toHtml()
          : format === "markdown"
            ? block.toMarkdown()
            : block.toPdf?.();
      if (line !== undefined) lines.push(line);
    }
    return lines;
  }
}

export const BAD_ARTICLE: BadBlock[] = [
  new BadHeading("Visitor Pattern"),
  new BadParagraph("Add new operations without changing your classes."),
  new BadImage("diagram.png", "Visitor diagram"),
];

export function main() {
  const service = new BadExportService();

  console.log("HTML:");
  service.export(BAD_ARTICLE, "html").forEach((l) => console.log(l));

  // New feature: export to PDF
  const pdf = service.export(BAD_ARTICLE, "pdf");
  console.log("PDF:");
  pdf.forEach((line) => console.log(line));
  console.log(`PDF blocks: ${pdf.length} of ${BAD_ARTICLE.length}`); // ❌ 2 of 3: the image is missing
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
