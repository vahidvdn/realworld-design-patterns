import { badCountProducts, badProductNames, main } from "./bad-practice";
import { ProductApi, PRODUCTS } from "./iterator-pattern";

describe("Iterator Pattern bad practice", () => {
  let api: ProductApi;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    api = new ProductApi(PRODUCTS);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should read all pages when the paging loop is written correctly", () => {
    expect(badProductNames(api)).toHaveLength(5);
  });

  it("should miss products when the copied paging loop is wrong", () => {
    expect(badCountProducts(api)).toBe(2);
  });

  it("should run the example with a wrong total", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Total products:", 2);
  });
});
