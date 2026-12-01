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
  const email = new BadEmail();
  const inventory = new BadInventory({ keyboard: 1 }, email);
  const payment = new BadPayment(inventory, email);
  const checkout = new BadCheckout(payment);

  // 1) Normal checkout: works fine
  checkout.placeOrder({
    id: "A-100",
    item: "keyboard",
    quantity: 1,
    amount: 49,
    email: "john@example.com",
  });

  // 2) Now we only want to charge a monthly subscription fee.
  //    It's just a payment: no product, no stock, no order email.
  //    But Payment calls Inventory and Email by itself, so we can't use it alone:
  payment.charge({
    id: "SUB-1",
    item: "premium-plan",
    quantity: 1,
    amount: 9,
    email: "john@example.com",
  });
  // ❌ Inventory: premium-plan is out of stock
  // ❌ Payment: refunded 9 EUR
  // ❌ Email: "Order SUB-1 cancelled"
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
