import { Order } from "./mediator-pattern";

// Every component holds direct references to the others (spaghetti of dependencies)

export class BadEmail {
  readonly sent: string[] = [];

  send(to: string, subject: string) {
    this.sent.push(subject);
    console.log(`Email: "${subject}" sent to ${to}`);
  }
}

export class BadInventory {
  // Inventory needs Payment (for refunds) and Email (for cancellations)
  payment?: BadPayment;

  constructor(
    private readonly stock: Record<string, number>,
    private readonly email: BadEmail,
  ) {}

  reserve(order: Order): boolean {
    const available = this.stock[order.item] ?? 0;
    if (available < order.quantity) {
      console.log(`Inventory: ${order.item} is out of stock`);
      this.payment?.refund(order); // a.3: calls back into Payment
      this.email.send(order.email, `Order ${order.id} cancelled`);
      return false;
    }

    this.stock[order.item] = available - order.quantity;
    console.log(`Inventory: reserved ${order.quantity}x ${order.item}`);
    return true;
  }
}

export class BadPayment {
  // Payment needs Inventory and Email
  constructor(
    readonly method: string,
    private readonly inventory: BadInventory,
    private readonly email: BadEmail,
  ) {
    inventory.payment = this; // circular dependency: overwrites any previous payment!
  }

  charge(order: Order) {
    console.log(`Payment (${this.method}): charged ${order.amount} EUR`);
    if (this.inventory.reserve(order)) {
      // a.2
      this.email.send(order.email, `Order ${order.id} confirmed`); // a.4
    }
  }

  refund(order: Order) {
    console.log(`Payment (${this.method}): refunded ${order.amount} EUR`);
  }
}

export class BadCheckout {
  constructor(private readonly payment: BadPayment) {}

  placeOrder(order: Order) {
    console.log(`Checkout: order ${order.id} placed`);
    this.payment.charge(order); // a.1
  }
}

export function main() {
  // Wiring order matters, and every class depends on the others
  const email = new BadEmail();
  const inventory = new BadInventory({ keyboard: 1 }, email);
  const card = new BadPayment("card", inventory, email);
  const checkout = new BadCheckout(card);

  // A new requirement: add PayPal for express checkout.
  // Its constructor silently replaces `inventory.payment` (hidden coupling)
  const paypal = new BadPayment("paypal", inventory, email);
  const expressCheckout = new BadCheckout(paypal);

  const order: Order = {
    id: "A-100",
    item: "keyboard",
    quantity: 1,
    amount: 49,
    email: "john@example.com",
  };

  expressCheckout.placeOrder(order); // works: paid with PayPal, confirmed

  // Out of stock: the customer paid by card...
  checkout.placeOrder({ ...order, id: "A-101" });
  // ❌ ...but the refund goes to PayPal, because Inventory refunds
  // whichever Payment was wired into it last
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
