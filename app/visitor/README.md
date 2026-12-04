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

## 🤔 Visitor vs Strategy

`ExportService.export(blocks, exporter)` takes an exporter object and runs it, just like a [Strategy](../strategy-pattern/). So a visitor **is** a kind of strategy: a swappable operation. The difference is one extra dimension:

- **Strategy**: one choice, _which algorithm_. Every strategy does the same job on the same kind of input (e.g. `authenticate()` with Google, Facebook or LinkedIn).
- **Visitor**: two choices at once, _which operation_ (HTML, Markdown, PDF) × _which element type_ (Heading, Paragraph, Image). The result depends on both.

With a plain strategy, every exporter has to check the block type itself:

```ts
class HtmlExportStrategy {
  export(block: Block) {
    if (block instanceof Heading) return `<h1>${block.text}</h1>`;
    if (block instanceof Paragraph) return `<p>${block.text}</p>`;
    // forgot Image? no error, it just returns undefined
  }
}
```

The same exporter, solved with a visitor:

```ts
// 1. One method per block type
interface BlockVisitor<R> {
  visitHeading(block: Heading): R;
  visitParagraph(block: Paragraph): R;
  visitImage(block: Image): R;
}

// 2. Each block calls the matching method (double dispatch)
interface Block {
  accept<R>(visitor: BlockVisitor<R>): R;
}

class Heading implements Block {
  constructor(readonly text: string) {}
  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitHeading(this);
  }
}

class Paragraph implements Block {
  constructor(readonly text: string) {}
  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitParagraph(this);
  }
}

class Image implements Block {
  constructor(readonly src: string, readonly alt: string) {}
  accept<R>(visitor: BlockVisitor<R>): R {
    return visitor.visitImage(this);
  }
}

// 3. The exporter: no instanceof, every block type handled
class HtmlExporter implements BlockVisitor<string> {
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

// 4. Usage: the block picks the right method itself
const blocks: Block[] = [new Heading("Hi"), new Paragraph("Text"), new Image("a.png", "A")];
blocks.map((block) => block.accept(new HtmlExporter()));
// ['<h1>Hi</h1>', '<p>Text</p>', '<img src="a.png" alt="A">']
```

And if you forget `visitImage()`, it doesn't compile:

```text
Class 'HtmlExporter' incorrectly implements interface 'BlockVisitor<string>'.
Property 'visitImage' is missing in type 'HtmlExporter' but required in type 'BlockVisitor<string>'.
```

What the visitor improves:

1. **No type checks**: `block.accept(exporter)` lets the block itself call the matching `visit...()` method (_double dispatch_). No `instanceof`, no `switch`.
2. **Forgetting a type is a compile error, not a silent `undefined`**: `BlockVisitor` lists one method per block type, so TypeScript checks every exporter is complete.
3. **Adding a block type is safe**: add `visitVideo()` to `BlockVisitor`, and TypeScript points to every exporter that still needs it. With `instanceof` chains, you'd have to find them all yourself.
4. **Each block gets the right type**: in `visitImage(block: Image)`, `block.src` is just there, no casting.

**In short:** Strategy swaps _how one thing is done_. Visitor adds _new operations over several types_, and picks the right behavior per type automatically.

## ⚠️ Things to Keep in Mind

- Visitor makes adding **operations** easy, but adding a new **block type** (e.g. `Video`) means adding a method to every visitor. Use it when the classes are stable and the operations keep growing.
- Visitors can only use what the blocks expose publicly (here, `readonly` fields).
