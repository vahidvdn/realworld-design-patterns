import {
  countProducts,
  main,
  PaginatedApiIterator,
  ProductApi,
  ProductCatalog,
  productNames,
  PRODUCTS,
} from "./iterator-pattern";

describe("Iterator Pattern", () => {
  let api: ProductApi;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    api = new ProductApi(PRODUCTS);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should return products one by one with next()", () => {
    const iterator = new PaginatedApiIterator(api);

    expect(iterator.next()).toEqual({ done: false, value: PRODUCTS[0] });
    expect(iterator.next()).toEqual({ done: false, value: PRODUCTS[1] });
    expect(iterator.next()).toEqual({ done: false, value: PRODUCTS[2] });
  });

  it("should go through all pages and then finish", () => {
    const iterator = new PaginatedApiIterator(api);
    for (let i = 0; i < PRODUCTS.length; i++) iterator.next();

    expect(iterator.next()).toEqual({ done: true, value: undefined });
  });

  it("should work with for...of", () => {
    expect(productNames(new ProductCatalog(api))).toEqual([
      "Keyboard",
      "Mouse",
      "Monitor",
      "Laptop",
      "Headset",
    ]);
  });

  it("should count every product across all pages", () => {
    expect(countProducts(new ProductCatalog(api))).toBe(5);
  });

  it("should fetch pages lazily, only when needed", () => {
    const getPage = jest.spyOn(api, "getPage");

    for (const _product of new ProductCatalog(api)) {
      break; // only the first product is needed
    }

    expect(getPage).toHaveBeenCalledTimes(1);
  });

  it("should handle an empty catalog", () => {
    expect(countProducts(new ProductCatalog(new ProductApi([])))).toBe(0);
  });

  it("should let the same consumers work with a plain array", () => {
    expect(countProducts(PRODUCTS)).toBe(5);
    expect(productNames(PRODUCTS)).toHaveLength(5);
  });

  it("should run the example", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Total products:", 5);
    expect(console.log).toHaveBeenCalledWith("From an array:", 5);
  });
});
