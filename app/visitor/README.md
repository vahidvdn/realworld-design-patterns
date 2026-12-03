# 🧳 Visitor Pattern

![visitor-design-pattern](../../assets/visitor-pattern.png)

## 💡 Use Case

The Visitor pattern lets you **add new operations to a group of classes without changing those classes**. Each operation lives in its own class (a _visitor_), and the classes just `accept` it.

When to use the Visitor pattern:

- You have a stable set of classes (they rarely change)
- But you keep adding new operations on them (export, validate, render, index, ...)
- You don't want every class to grow with unrelated logic

In this example, we have a **CMS / blog editor**. An article is made of content blocks: 🔠 `Heading`, 📝 `Paragraph` and 🖼️ `Image`. We export articles to HTML and Markdown, and build a search index. Then a new feature comes in: **export to PDF**.

## ❌ Bad Practice

Every block class implements every operation itself:

```ts
export class BadHeading {
  toHtml() { return `<h1>${this.text}</h1>`; }
  toMarkdown() { return `# ${this.text}`; }
  toSearchText() { return this.text; }
  toPdf() { return `[PDF heading, 24pt] ${this.text}`; } // ✏️ edited
}

export class BadParagraph {
  toHtml() { /* ... */ }
  toMarkdown() { /* ... */ }
  toSearchText() { /* ... */ }
  toPdf() { /* ... */ } // ✏️ edited
}

export class BadImage {
  toHtml() { /* ... */ }
  toMarkdown() { /* ... */ }
  toSearchText() { /* ... */ }
  // ❌ toPdf() was forgotten here
}
```

The new PDF export needs a change in **every** block class. One was forgotten:

```text
PDF:
[PDF heading, 24pt] Visitor Pattern
[PDF text, 12pt] Add new operations without changing your classes.
PDF blocks: 2 of 3     ❌ the image is missing
```

### 🔥 Why This Is Bad

1. **Every new export format means editing EVERY block class**
2. **Blocks bloat** with HTML, Markdown, search and PDF logic (violates the Single Responsibility Principle)
3. **Forget one block → broken export**

## ✅ Good Practice

The blocks only hold data, and have a single `accept()` method that calls the matching `visit...()` method:

```ts
export interface BlockVisitor<R> {
  visitHeading(block: Heading): R;
  visitParagraph(block: Paragraph): R;
  visitImage(block: Image): R;
}

export class Heading implements Block {
  constructor(readonly text: string) {}

  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitHeading(this);
  }
}
```

Each operation is its own visitor class, with one method per block type:

```ts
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

// MarkdownExporter, SearchIndexer: same idea
```

The new feature is **just one new class**. No block class is touched:

```ts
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
```

If you forget `visitImage()`, TypeScript fails to compile, because `BlockVisitor` requires a method for every block type.

### 🧼 Clean Usage (Client Code)

```ts
export class ExportService {
  export(blocks: Block[], exporter: BlockVisitor<string>): string[] {
    return blocks.map((block) => block.accept(exporter));
  }
}

service.export(article, new HtmlExporter());
service.export(article, new PdfExporter());
```

```text
PDF:
[PDF heading, 24pt] Visitor Pattern
[PDF text, 12pt] Add new operations without changing your classes.
[PDF image] diagram.png
PDF blocks: 3 of 3     ✅
```

## ⚠️ Things to Keep in Mind

- Visitor makes adding **operations** easy, but adding a new **block type** (e.g. `Video`) means adding a method to every visitor. Use it when the classes are stable and the operations keep growing.
- Visitors can only use what the blocks expose publicly (here, `readonly` fields).
- Why `accept()` and not just a `switch` on the block type? `accept()` lets each block pick the right `visit...()` method itself (this is called _double dispatch_), so there is no `switch` to forget to update.
