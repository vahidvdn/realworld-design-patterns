import {
  ConnectionPool,
  Database,
  DatabaseServer,
  main,
  OrderService,
  UserService,
} from "./singleton-pattern";

describe("Singleton Pattern", () => {
  beforeEach(() => {
    Database.resetInstance();
    ConnectionPool.reset();
    DatabaseServer.reset();
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should always return the same instance", () => {
    expect(Database.getInstance()).toBe(Database.getInstance());
  });

  it("should create the connection pool only once", () => {
    Database.getInstance();
    Database.getInstance();
    Database.getInstance();

    const poolCalls = (console.log as jest.Mock).mock.calls.filter(([msg]) =>
      String(msg).startsWith("Connection pool"),
    );
    expect(poolCalls).toHaveLength(1);
    expect(DatabaseServer.getOpenConnections()).toBe(ConnectionPool.SIZE);
  });

  it("should share the same instance across services", () => {
    const userService = new UserService();
    const orderService = new OrderService();

    expect(userService.db).toBe(orderService.db);
    expect(userService.db.getPoolId()).toBe(1);
  });

  it("should share state across services", () => {
    new UserService().findById(1);
    new OrderService().findByUser(1);

    expect(Database.getInstance().getExecutedQueries()).toEqual([
      "SELECT * FROM users WHERE id = 1",
      "SELECT * FROM orders WHERE user_id = 1",
    ]);
  });

  it("should never exhaust DB connections, however many call sites", () => {
    for (let i = 0; i < 100; i++) {
      new UserService();
      new OrderService();
    }

    expect(DatabaseServer.getOpenConnections()).toBe(ConnectionPool.SIZE);
  });

  it("should reject connections beyond the server limit", () => {
    DatabaseServer.connect(DatabaseServer.MAX_CONNECTIONS);

    expect(() => DatabaseServer.connect(1)).toThrow("Too many connections");
  });

  it("should run the example with one shared database", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Same instance:", true);
    expect(console.log).toHaveBeenCalledWith("Open connections:", 10);
    expect(console.log).toHaveBeenCalledWith("Total queries:", 2);
  });
});
