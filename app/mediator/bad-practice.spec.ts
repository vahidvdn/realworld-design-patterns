import {
  BadCheckout,
  BadEmail,
  BadInventory,
  BadPayment,
  main,
} from "./bad-practice";
import { Order } from "./mediator-pattern";

const order: Order = {
  id: "A-100",
  item: "keyboard",
  quantity: 1,
  amount: 49,
  email: "john@example.com",
};

describe("Mediator Pattern bad practice", () => {
  let email: BadEmail;
  let inventory: BadInventory;
  let payment: BadPayment;
  let checkout: BadCheckout;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    email = new BadEmail();
    inventory = new BadInventory({ keyboard: 1 }, email);
    payment = new BadPayment(inventory, email);
    checkout = new BadCheckout(payment);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should confirm when the item is in stock", () => {
    checkout.placeOrder(order);
    expect(email.sent).toEqual(["Order A-100 confirmed"]);
  });

  it("should refund and cancel when the item is out of stock", () => {
    const refund = jest.spyOn(payment, "refund");

    checkout.placeOrder({ ...order, item: "mouse" });

    expect(refund).toHaveBeenCalled();
    expect(email.sent).toEqual(["Order A-100 cancelled"]);
  });

  it("should create a circular dependency between Payment and Inventory", () => {
    expect(inventory.payment).toBe(payment);
  });

  it("should silently skip the refund when Inventory is used alone", () => {
    const alone = new BadInventory({}, email);
    expect(alone.reserve(order)).toBe(false);
    expect(email.sent).toEqual(["Order A-100 cancelled"]);
  });

  it("should not be able to charge without also touching inventory and email", () => {
    const reserve = jest.spyOn(inventory, "reserve");
    const refund = jest.spyOn(payment, "refund");

    payment.charge({ ...order, id: "SUB-1", item: "premium-plan" });

    expect(reserve).toHaveBeenCalled();
    expect(refund).toHaveBeenCalled();
    expect(email.sent).toEqual(["Order SUB-1 cancelled"]);
  });

  it("should run the example and wrongly cancel the subscription", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Payment: refunded 9 EUR");
    expect(console.log).toHaveBeenCalledWith(
      'Email: "Order SUB-1 cancelled" sent to john@example.com',
    );
  });
});
