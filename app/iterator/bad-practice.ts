import { PRODUCTS, ProductApi } from "./iterator-pattern";

// Every consumer talks to the API directly, and has to know about pages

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

export function main() {
  const api = new ProductApi(PRODUCTS);

  console.log("Products:", badProductNames(api).join(", "));
  console.log("Total products:", badCountProducts(api)); // ❌ 2 instead of 5
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
