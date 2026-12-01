import {
  Checkout,
  CheckoutMediator,
  Email,
  Inventory,
  main,
  Mediator,
  Order,
  Payment,
} from "./mediator-pattern";

const order: Order = {
  id: "A-100",
  item: "keyboard",
  quantity: 1,
  amount: 49,
  email: "john@example.com",
};

describe("Mediator Pattern", () => {
  let checkout: Checkout;
  let payment: Payment;
  let inventory: Inventory;
  let email: Email;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    checkout = new Checkout();
    payment = new Payment();
    inventory = new Inventory({ keyboard: 1 });
    email = new Email();
    new CheckoutMediator(checkout, payment, inventory, email);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should charge, reserve and confirm when the item is in stock", () => {
    const charge = jest.spyOn(payment, "charge");
    const refund = jest.spyOn(payment, "refund");

    checkout.placeOrder(order);

    expect(charge).toHaveBeenCalledWith(order);
    expect(refund).not.toHaveBeenCalled();
    expect(inventory.getStock("keyboard")).toBe(0);
    expect(email.sent).toEqual(["Order A-100 confirmed"]);
  });

  it("should refund and cancel when the item is out of stock", () => {
    const refund = jest.spyOn(payment, "refund");

    checkout.placeOrder({ ...order, item: "mouse" });

    expect(refund).toHaveBeenCalled();
    expect(inventory.getStock("mouse")).toBe(0);
    expect(email.sent).toEqual(["Order A-100 cancelled"]);
  });

  it("should let components work alone, without a mediator", () => {
    const lonely = new Checkout();
    expect(() => lonely.placeOrder(order)).not.toThrow();
    expect(() => new Payment().charge(order)).not.toThrow();
    expect(() => new Inventory({}).reserve(order)).not.toThrow();
    expect(() => new Inventory({ keyboard: 1 }).reserve(order)).not.toThrow();
  });

  it("should only talk to the mediator (easy to test in isolation)", () => {
    const mediator: Mediator = { notify: jest.fn() };
    const solo = new Inventory({ keyboard: 5 });
    solo.setMediator(mediator);

    solo.reserve(order);

    expect(mediator.notify).toHaveBeenCalledWith(solo, "itemsReserved", order);
    expect(solo.getStock("keyboard")).toBe(4);
  });

  it("should run the example and charge the subscription alone", () => {
    main();

    expect(console.log).toHaveBeenCalledWith(
      'Email: "Order A-100 confirmed" sent to john@example.com',
    );
    expect(console.log).toHaveBeenCalledWith("Payment: charged 9 EUR");
    expect(console.log).not.toHaveBeenCalledWith("Payment: refunded 9 EUR");
  });
});
