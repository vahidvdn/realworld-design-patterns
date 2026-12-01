export type Row = Record<string, unknown>;

// Simulates the database server: it only accepts a limited number of connections
export class DatabaseServer {
  static readonly MAX_CONNECTIONS = 25;
  private static openConnections = 0;

  static connect(count: number) {
    if (this.openConnections + count > this.MAX_CONNECTIONS) {
      throw new Error(
        `Too many connections (${this.openConnections}/${this.MAX_CONNECTIONS} in use)`,
      );
    }
    this.openConnections += count;
  }

  static getOpenConnections(): number {
    return this.openConnections;
  }

  // Only meant for tests
  static reset() {
    this.openConnections = 0;
  }
}

// A pool of connections, opened up front (expensive!)
export class ConnectionPool {
  static readonly SIZE = 10;
  private static created = 0;

  readonly id: number;

  constructor() {
    DatabaseServer.connect(ConnectionPool.SIZE);
    this.id = ++ConnectionPool.created;
    console.log(
      `Connection pool #${this.id} created (${ConnectionPool.SIZE} connections)`,
    );
  }

  // Only meant for tests
  static reset() {
    this.created = 0;
  }
}

export class Database {
  // private static instance (only one!)
  private static instance: Database | null = null;

  private readonly pool = new ConnectionPool();
  private readonly executed: string[] = [];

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
    this.executed.push(sql);
    console.log(`[pool #${this.pool.id}] ${sql}`);
    return [];
  }

  getPoolId(): number {
    return this.pool.id;
  }

  getExecutedQueries(): readonly string[] {
    return this.executed;
  }

  // Only meant for tests, so each test starts from a fresh instance
  static resetInstance() {
    Database.instance = null;
  }
}

// Different parts of the application, all sharing the same database
export class UserService {
  readonly db = Database.getInstance();

  findById(id: number): Row[] {
    return this.db.query(`SELECT * FROM users WHERE id = ${id}`);
  }
}

export class OrderService {
  readonly db = Database.getInstance();

  findByUser(userId: number): Row[] {
    return this.db.query(`SELECT * FROM orders WHERE user_id = ${userId}`);
  }
}

// Example usage
export function main() {
  const userService = new UserService();
  const orderService = new OrderService();

  userService.findById(1);
  orderService.findByUser(1);

  console.log("Same instance:", userService.db === orderService.db);
  console.log("Open connections:", DatabaseServer.getOpenConnections());
  console.log(
    "Total queries:",
    Database.getInstance().getExecutedQueries().length,
  );
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
