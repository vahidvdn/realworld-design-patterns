import { ConnectionPool, DatabaseServer, Row } from "./singleton-pattern";

export class BadDatabase {
  private readonly pool = new ConnectionPool();
  private readonly executed: string[] = [];

  // public constructor: anybody can create as many databases (pools) as they want
  constructor() {}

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
}

export class BadUserService {
  readonly db = new BadDatabase(); // pool #1

  findById(id: number): Row[] {
    return this.db.query(`SELECT * FROM users WHERE id = ${id}`);
  }
}

export class BadOrderService {
  readonly db = new BadDatabase(); // pool #2, #3 ...

  findByUser(userId: number): Row[] {
    return this.db.query(`SELECT * FROM orders WHERE user_id = ${userId}`);
  }
}

export function main() {
  const userService = new BadUserService();
  const orderService = new BadOrderService();

  userService.findById(1);
  orderService.findByUser(1);

  console.log("Same instance:", userService.db === orderService.db); // false
  console.log("Open connections:", DatabaseServer.getOpenConnections()); // 20

  // One more call site, one more pool... the DB server runs out of connections
  try {
    new BadOrderService();
  } catch (error) {
    console.log("Error:", (error as Error).message);
  }
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
