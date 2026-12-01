# 📚 Singleton Pattern

![singleton-design-pattern](../../assets/singleton-pattern.jpg)

## 💡 Use Case

The Singleton pattern ensures a class has **only one instance** and provides a **global access point** to it.

When to use the Singleton pattern:

- You need exactly one shared resource across the whole app (DB connection pool, config, cache, logger)
- Creating the object is expensive and should happen only once
- All parts of the app must see the same state

In this example, we build a **Database** client. Creating it opens a connection pool (10 connections), and the database server only accepts 25 connections in total. Every service (users, orders, ...) needs to run queries.

## ❌ Bad Practice

Every service creates its own database with `new`:

```ts
export class BadDatabase {
  private readonly pool = new ConnectionPool(); // opens 10 connections

  // public constructor: anybody can create as many databases (pools) as they want
  constructor() {}

  query(sql: string): Row[] {
    // ...
  }
}

export class BadUserService {
  readonly db = new BadDatabase(); // pool #1
}

export class BadOrderService {
  readonly db = new BadDatabase(); // pool #2, #3 ...
}

new BadUserService(); // 10 connections
new BadOrderService(); // 20 connections
new BadOrderService(); // ❌ Error: Too many connections (20/25 in use)
```

### 🔥 Why This Is Bad

1. **A new connection pool per call site**: every `new` runs the expensive setup again
2. **State isn't shared**: each instance keeps its own pool and its own state
3. **Exhausts DB connections**: a few call sites are enough to hit the server's connection limit

## ✅ Good Practice

Make the constructor `private`, keep the only instance in a `private static` field, and expose it through `public static getInstance()`:

```ts
export class Database {
  // private static instance (only one!)
  private static instance: Database | null = null;

  private readonly pool = new ConnectionPool();

  // private constructor: `new Database()` is not allowed outside this class
  private constructor() {}

  // public static getInstance(): the global access point
  static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  query(sql: string): Row[] {
    // ...
  }
}
```

### 🧼 Clean Usage (Client Code)

```ts
export class UserService {
  readonly db = Database.getInstance();
}

export class OrderService {
  readonly db = Database.getInstance();
}

const db = Database.getInstance();
db.query("SELECT * FROM users WHERE id = 1");

new UserService().db === new OrderService().db; // true ✅ same instance
DatabaseServer.getOpenConnections(); // 10, no matter how many services
```

`new Database()` is now a compile-time error, so there is no way to accidentally open a second pool.

## ⚠️ Things to Keep in Mind

- A singleton is **global state**. Overusing it hides dependencies and couples code together.
- It makes testing harder, since state leaks between tests. That's why this example has a `resetInstance()` helper for tests.
- In many frameworks (e.g. NestJS, Angular), the [Dependency Injection](../dependency-injection/) container already gives you singleton-scoped services. Prefer that over a hand-written singleton when available.
