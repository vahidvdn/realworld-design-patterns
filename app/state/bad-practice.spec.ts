import { BadOrder, main } from "./bad-practice";

describe("State Pattern bad practice", () => {
  let order: BadOrder;

  beforeEach(() => {
    order = new BadOrder("A-100");
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should move pending → paid → shipped", () => {
    order.next();
    expect(order.status).toBe("paid");

    order.next();
    expect(order.status).toBe("shipped");

    expect(() => order.next()).toThrow("already shipped");
  });

  it("should cancel pending and paid orders", () => {
    order.cancel();
    expect(order.status).toBe("cancelled");

    const paid = new BadOrder("A-101");
    paid.next();
    paid.cancel();
    expect(paid.status).toBe("cancelled");
  });

  it("should reject moves on cancelled and shipped orders", () => {
    order.status = "cancelled";
    expect(() => order.next()).toThrow("is cancelled");
    expect(() => order.cancel()).toThrow("already cancelled");
    expect(() => order.ship()).toThrow("is cancelled");

    order.status = "shipped";
    expect(() => order.cancel()).toThrow("cannot be cancelled");
    expect(() => order.ship()).toThrow("already shipped");
  });

  it("should let an illegal move slip in (ship before pay)", () => {
    order.ship();
    expect(order.status).toBe("shipped");
  });

  it("should allow anyone to set any status directly", () => {
    order.status = "shipped"; // no rules enforced
    expect(order.status).toBe("shipped");
  });

  it("should run the example and ship an unpaid order", () => {
    main();
    expect(console.log).toHaveBeenCalledWith("Status:", "shipped");
  });
});
