export interface Product {
  name: string;
  price: number;
}

export interface Page {
  items: Product[];
  hasMore: boolean;
}

export const PRODUCTS: Product[] = [
  { name: "Keyboard", price: 49 },
  { name: "Mouse", price: 25 },
  { name: "Monitor", price: 199 },
  { name: "Laptop", price: 999 },
  { name: "Headset", price: 79 },
];

// A (fake) remote API that returns products page by page
export class ProductApi {
  static readonly PAGE_SIZE = 2;

  constructor(private readonly products: Product[]) {}

  getPage(n: number): Page {
    console.log(`ProductApi: GET /products?page=${n}`);
    const start = (n - 1) * ProductApi.PAGE_SIZE;
    const end = start + ProductApi.PAGE_SIZE;
    return {
      items: this.products.slice(start, end),
      hasMore: end < this.products.length,
    };
  }
}

// The iterator: the ONLY place that knows about pages and indexes
export class PaginatedApiIterator implements Iterator<Product> {
  private items: Product[] = [];
  private index = 0;
  private pageNumber = 0;
  private hasMore = true;

  constructor(private readonly api: ProductApi) {}

  // You never call next() yourself: `for...of` calls it automatically,
  // once per loop, until it returns { done: true }
  next(): IteratorResult<Product> {
    // current page used up? fetch the next one (lazily, only when needed)
    while (this.index >= this.items.length) {
      if (!this.hasMore) return { done: true, value: undefined };

      const page = this.api.getPage(++this.pageNumber);
      this.items = page.items;
      this.index = 0;
      this.hasMore = page.hasMore;
    }

    return { done: false, value: this.items[this.index++] };
  }
}

// The collection: hands out an iterator, so it works with `for...of`
export class ProductCatalog implements Iterable<Product> {
  constructor(private readonly api: ProductApi) {}

  [Symbol.iterator](): Iterator<Product> {
    return new PaginatedApiIterator(this.api);
  }
}

// Consumers: they just ask for the next product, they don't care where it comes from
export function productNames(products: Iterable<Product>): string[] {
  const names: string[] = [];
  for (const product of products) {
    names.push(product.name);
  }
  return names;
}

export function countProducts(products: Iterable<Product>): number {
  let count = 0;
  for (const _product of products) {
    count++;
  }
  return count;
}

// Example usage
export function main() {
  const catalog = new ProductCatalog(new ProductApi(PRODUCTS));

  console.log("Products:", productNames(catalog).join(", "));
  console.log("Total products:", countProducts(catalog)); // ✅ 5

  // Same consumers, different storage: a plain array (built-in ArrayIterator)
  console.log("From an array:", countProducts(PRODUCTS)); // ✅ 5
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
