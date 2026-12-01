import {
  BadDatabase,
  BadOrderService,
  BadUserService,
  main,
} from "./bad-practice";
import { ConnectionPool, DatabaseServer } from "./singleton-pattern";

describe("Singleton Pattern bad practice", () => {
  beforeEach(() => {
    ConnectionPool.reset();
    DatabaseServer.reset();
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should create multiple instances", () => {
    expect(new BadDatabase()).not.toBe(new BadDatabase());
  });

  it("should create a new connection pool per call site", () => {
    const userService = new BadUserService();
    const orderService = new BadOrderService();

    expect(userService.db.getPoolId()).toBe(1);
    expect(orderService.db.getPoolId()).toBe(2);
    expect(DatabaseServer.getOpenConnections()).toBe(2 * ConnectionPool.SIZE);
  });

  it("should not share state", () => {
    const userService = new BadUserService();
    const orderService = new BadOrderService();

    userService.findById(1);
    orderService.findByUser(1);

    expect(userService.db.getExecutedQueries()).toHaveLength(1);
    expect(orderService.db.getExecutedQueries()).toHaveLength(1);
  });

  it("should exhaust DB connections", () => {
    new BadUserService();
    new BadOrderService();

    expect(() => new BadOrderService()).toThrow("Too many connections");
  });

  it("should run the example and run out of connections", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Same instance:", false);
    expect(console.log).toHaveBeenCalledWith("Open connections:", 20);
    expect(console.log).toHaveBeenCalledWith(
      "Error:",
      "Too many connections (20/25 in use)",
    );
  });
});
