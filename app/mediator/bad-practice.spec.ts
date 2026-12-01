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
    payment = new BadPayment("card", inventory, email);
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

  it("should refund through the wrong payment once a second one is wired", () => {
    const paypal = new BadPayment("paypal", inventory, email);
    const cardRefund = jest.spyOn(payment, "refund");
    const paypalRefund = jest.spyOn(paypal, "refund");

    checkout.placeOrder({ ...order, item: "mouse" }); // paid by card

    expect(cardRefund).not.toHaveBeenCalled();
    expect(paypalRefund).toHaveBeenCalled();
  });

  it("should run the example and refund a card payment via PayPal", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Payment (card): charged 49 EUR");
    expect(console.log).toHaveBeenCalledWith(
      "Payment (paypal): refunded 49 EUR",
    );
    expect(console.log).not.toHaveBeenCalledWith(
      "Payment (card): refunded 49 EUR",
    );
  });
});
