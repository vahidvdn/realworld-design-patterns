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
    private readonly inventory: BadInventory,
    private readonly email: BadEmail,
  ) {
    inventory.payment = this; // circular dependency
  }

  charge(order: Order) {
    console.log(`Payment: charged ${order.amount} EUR`);
    if (this.inventory.reserve(order)) {
      // a.2
      this.email.send(order.email, `Order ${order.id} confirmed`); // a.4
    }
  }

  refund(order: Order) {
    console.log(`Payment: refunded ${order.amount} EUR`);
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
  const payment = new BadPayment(inventory, email);
  const checkout = new BadCheckout(payment);

  const order: Order = {
    id: "A-100",
    item: "keyboard",
    quantity: 1,
    amount: 49,
    email: "john@example.com",
  };

  checkout.placeOrder(order);
  checkout.placeOrder({ ...order, id: "A-101" });

  console.log("Emails:", email.sent);
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
