import {
  ARTICLE,
  BlockVisitor,
  ExportService,
  Heading,
  HtmlExporter,
  Image,
  main,
  MarkdownExporter,
  Paragraph,
  PdfExporter,
  SearchIndexer,
} from "./visitor-pattern";

describe("Visitor Pattern", () => {
  const service = new ExportService();

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should call the matching visit method for each block", () => {
    const visitor: BlockVisitor<string> = {
      visitHeading: jest.fn(() => "heading"),
      visitParagraph: jest.fn(() => "paragraph"),
      visitImage: jest.fn(() => "image"),
    };

    expect(service.export(ARTICLE, visitor)).toEqual([
      "heading",
      "paragraph",
      "image",
    ]);
    expect(visitor.visitHeading).toHaveBeenCalledWith(ARTICLE[0]);
  });

  it("should export to HTML", () => {
    expect(service.export(ARTICLE, new HtmlExporter())).toEqual([
      "<h1>Visitor Pattern</h1>",
      "<p>Add new operations without changing your classes.</p>",
      '<img src="diagram.png" alt="Visitor diagram">',
    ]);
  });

  it("should export to Markdown", () => {
    expect(service.export(ARTICLE, new MarkdownExporter())).toEqual([
      "# Visitor Pattern",
      "Add new operations without changing your classes.",
      "![Visitor diagram](diagram.png)",
    ]);
  });

  it("should build search text", () => {
    expect(service.export(ARTICLE, new SearchIndexer())).toEqual([
      "Visitor Pattern",
      "Add new operations without changing your classes.",
      "Visitor diagram",
    ]);
  });

  it("should export every block to PDF (new feature, no block changed)", () => {
    const pdf = service.export(
      [new Heading("Title"), new Paragraph("Text"), new Image("a.png", "A")],
      new PdfExporter(),
    );

    expect(pdf).toEqual([
      "[PDF heading, 24pt] Title",
      "[PDF text, 12pt] Text",
      "[PDF image] a.png",
    ]);
  });

  it("should run the example with all blocks in the PDF", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("[PDF image] diagram.png");
    expect(console.log).toHaveBeenCalledWith("PDF blocks: 3 of 3");
  });
});
