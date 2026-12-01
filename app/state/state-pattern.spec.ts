import {
  CancelledState,
  main,
  Order,
  PaidState,
  PendingState,
  ShippedState,
} from "./state-pattern";

describe("State Pattern", () => {
  let order: Order;

  beforeEach(() => {
    order = new Order("A-100");
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should start as pending", () => {
    expect(order.getStatus()).toBe("pending");
  });

  it("should move pending → paid → shipped", () => {
    order.next();
    expect(order.getStatus()).toBe("paid");

    order.next();
    expect(order.getStatus()).toBe("shipped");
  });

  it("should cancel a pending order", () => {
    order.cancel();
    expect(order.getStatus()).toBe("cancelled");
  });

  it("should cancel a paid order and refund", () => {
    order.next();
    order.cancel();

    expect(order.getStatus()).toBe("cancelled");
    expect(console.log).toHaveBeenCalledWith(
      "Order A-100: cancelled, refunding payment",
    );
  });

  it("should reject moves after shipping", () => {
    order.setState(new ShippedState());

    expect(() => order.next()).toThrow("already shipped");
    expect(() => order.cancel()).toThrow("cannot be cancelled");
    expect(order.getStatus()).toBe("shipped");
  });

  it("should reject moves after cancelling", () => {
    order.setState(new CancelledState());

    expect(() => order.next()).toThrow("is cancelled");
    expect(() => order.cancel()).toThrow("already cancelled");
    expect(order.getStatus()).toBe("cancelled");
  });

  it("should let each state decide what comes next", () => {
    order.setState(new PendingState());
    order.next();
    expect(order.getStatus()).toBe(new PaidState().name);
  });

  it("should run the example", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Status:", "shipped");
    expect(console.log).toHaveBeenCalledWith(
      "Error:",
      "Order A-100 is shipped and cannot be cancelled",
    );
    expect(console.log).toHaveBeenCalledWith("Status:", "cancelled");
  });
});
