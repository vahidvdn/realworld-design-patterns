# 🔁 Iterator Pattern

![iterator-design-pattern](../../assets/iterator-pattern.png)

## 💡 Use Case

The Iterator pattern lets you **go through the items of a collection one by one**, without knowing **how the collection is stored** (array, pages from an API, tree, ...).

When to use the Iterator pattern:

- The data is stored in a non-trivial way (pages, cursors, trees, streams)
- Many places in the code need to loop over the same data
- You want to change how the data is stored without touching the code that uses it

In this example, we have a **product catalog** behind an API that returns products **page by page** (2 per page). Different parts of the app need to loop over all products.

## ❌ Bad Practice

Every consumer calls the API itself and handles the paging:

```ts
export function badProductNames(api: ProductApi): string[] {
  const names: string[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    const result = api.getPage(page); // a.1
    for (let i = 0; i < result.items.length; i++) {
      names.push(result.items[i].name); // a.2: loop i
    }
    hasMore = result.hasMore;
    page++; // a.3: n++
  }

  return names;
}

// The same paging loop, copied again... but one detail was missed
export function badCountProducts(api: ProductApi): number {
  const result = api.getPage(1);
  let count = 0;
  for (let i = 0; i < result.items.length; i++) {
    count++;
  }
  return count; // ❌ forgot to fetch the next pages
}
```

```text
Products: Keyboard, Mouse, Monitor, Laptop, Headset
Total products: 2   ❌ there are 5 products
```

### 🔥 Why This Is Bad

1. **Consumers must know how data is stored**: pages, `hasMore`, indexes...
2. **Paging and looping logic is repeated everywhere**: one copy gets it wrong, and the total is silently wrong
3. **Change the storage, break every consumer**: if the API switches to cursors, or the data moves to an array, every function must be rewritten

## ✅ Good Practice

Put the paging logic in **one place**, an iterator. It has a single method, `next()`, that returns the next product:

```ts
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
```

The collection hands out the iterator through `[Symbol.iterator]()`, which makes it work with `for...of`:

```ts
export class ProductCatalog implements Iterable<Product> {
  constructor(private readonly api: ProductApi) {}

  [Symbol.iterator](): Iterator<Product> {
    return new PaginatedApiIterator(this.api);
  }
}
```

Behind the scenes, `for (const product of catalog)` does roughly this:

```ts
const iterator = catalog[Symbol.iterator](); // a new PaginatedApiIterator
let result = iterator.next();
while (!result.done) {
  const product = result.value; // your loop body runs here
  result = iterator.next();
}
```

### 🧼 Clean Usage (Client Code)

Consumers just loop. They don't know (or care) about pages:

```ts
export function countProducts(products: Iterable<Product>): number {
  let count = 0;
  for (const _product of products) {
    count++;
  }
  return count;
}

const catalog = new ProductCatalog(new ProductApi(PRODUCTS));

countProducts(catalog); // ✅ 5 (all pages)
countProducts(PRODUCTS); // ✅ 5 (a plain array works too)
```

Arrays, `Map`, `Set` and strings already come with a built-in iterator, so the same consumer works with any of them. If the storage changes (cursors, a tree, ...), only the iterator changes.

## ⚠️ Things to Keep in Mind

- In TypeScript/JavaScript, the iterator protocol (`next()` + `Symbol.iterator`) is built into the language. You rarely need your own `Iterator` interface.
- Generators (`function*` and `yield`) are a shorter way to write iterators. For async sources like a real HTTP API, use an async iterator with `for await...of`.
- An iterator is **lazy**: pages are fetched only when needed. If the loop stops early (`break`), no more pages are fetched.
