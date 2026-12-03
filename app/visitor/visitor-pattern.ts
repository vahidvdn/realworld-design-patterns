// A visitor = one operation (export to HTML, Markdown, PDF, ...) for every block type
export interface BlockVisitor<R> {
  visitHeading(block: Heading): R;
  visitParagraph(block: Paragraph): R;
  visitImage(block: Image): R;
}

// Content blocks: they only hold data and `accept` a visitor. They never change 🔒
export interface Block {
  accept<R>(visitor: BlockVisitor<R>): R;
}

export class Heading implements Block {
  constructor(readonly text: string) {}

  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitHeading(this);
  }
}

export class Paragraph implements Block {
  constructor(readonly text: string) {}

  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitParagraph(this);
  }
}

export class Image implements Block {
  constructor(
    readonly src: string,
    readonly alt: string,
  ) {}

  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitImage(this);
  }
}

// Operations: each one lives in its own class
export class HtmlExporter implements BlockVisitor<string> {
  visitHeading(block: Heading) {
    return `<h1>${block.text}</h1>`;
  }

  visitParagraph(block: Paragraph) {
    return `<p>${block.text}</p>`;
  }

  visitImage(block: Image) {
    return `<img src="${block.src}" alt="${block.alt}">`;
  }
}

export class MarkdownExporter implements BlockVisitor<string> {
  visitHeading(block: Heading) {
    return `# ${block.text}`;
  }

  visitParagraph(block: Paragraph) {
    return block.text;
  }

  visitImage(block: Image) {
    return `![${block.alt}](${block.src})`;
  }
}

export class SearchIndexer implements BlockVisitor<string> {
  visitHeading(block: Heading) {
    return block.text;
  }

  visitParagraph(block: Paragraph) {
    return block.text;
  }

  visitImage(block: Image) {
    return block.alt;
  }
}

// ✅ New feature: just one new class. No block class was touched.
// If you forget a block type, TypeScript tells you (BlockVisitor requires all of them)
export class PdfExporter implements BlockVisitor<string> {
  visitHeading(block: Heading) {
    return `[PDF heading, 24pt] ${block.text}`;
  }

  visitParagraph(block: Paragraph) {
    return `[PDF text, 12pt] ${block.text}`;
  }

  visitImage(block: Image) {
    return `[PDF image] ${block.src}`;
  }
}

export class ExportService {
  export(blocks: Block[], exporter: BlockVisitor<string>): string[] {
    return blocks.map((block) => block.accept(exporter));
  }
}

export const ARTICLE: Block[] = [
  new Heading("Visitor Pattern"),
  new Paragraph("Add new operations without changing your classes."),
  new Image("diagram.png", "Visitor diagram"),
];

// Example usage
export function main() {
  const service = new ExportService();

  console.log("HTML:");
  service.export(ARTICLE, new HtmlExporter()).forEach((l) => console.log(l));

  // New feature: export to PDF
  const pdf = service.export(ARTICLE, new PdfExporter());
  console.log("PDF:");
  pdf.forEach((line) => console.log(line));
  console.log(`PDF blocks: ${pdf.length} of ${ARTICLE.length}`); // ✅ 3 of 3
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
