import { BAD_ARTICLE, BadExportService, main } from "./bad-practice";

describe("Visitor Pattern bad practice", () => {
  const service = new BadExportService();

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should export to HTML", () => {
    expect(service.export(BAD_ARTICLE, "html")).toHaveLength(3);
  });

  it("should export to Markdown", () => {
    expect(service.export(BAD_ARTICLE, "markdown")).toEqual([
      "# Visitor Pattern",
      "Add new operations without changing your classes.",
      "![Visitor diagram](diagram.png)",
    ]);
  });

  it("should build search text", () => {
    expect(BAD_ARTICLE.map((block) => block.toSearchText())).toEqual([
      "Visitor Pattern",
      "Add new operations without changing your classes.",
      "Visitor diagram",
    ]);
  });

  it("should silently drop the image from the PDF (toPdf was forgotten)", () => {
    const pdf = service.export(BAD_ARTICLE, "pdf");

    expect(pdf).toHaveLength(2);
    expect(pdf.join()).not.toContain("diagram.png");
  });

  it("should run the example with a block missing from the PDF", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("PDF blocks: 2 of 3");
  });
});
