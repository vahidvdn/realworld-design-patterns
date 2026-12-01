export interface Order {
  id: string;
  item: string;
  quantity: number;
  amount: number;
  email: string;
}

export type CheckoutEvent =
  "orderPlaced" | "paymentCharged" | "itemsReserved" | "outOfStock";

// The mediator: the only one who knows about everybody
export interface Mediator {
  notify(sender: Component, event: CheckoutEvent, order: Order): void;
}

// Components only know the mediator, never each other
export abstract class Component {
  protected mediator?: Mediator;

  setMediator(mediator: Mediator) {
    this.mediator = mediator;
  }
}

export class Checkout extends Component {
  placeOrder(order: Order) {
    console.log(`Checkout: order ${order.id} placed`);
    this.mediator?.notify(this, "orderPlaced", order);
  }
}

export class Payment extends Component {
  charge(order: Order) {
    console.log(`Payment: charged ${order.amount} EUR`);
    this.mediator?.notify(this, "paymentCharged", order);
  }

  refund(order: Order) {
    console.log(`Payment: refunded ${order.amount} EUR`);
  }
}

export class Inventory extends Component {
  constructor(private readonly stock: Record<string, number>) {
    super();
  }

  reserve(order: Order) {
    const available = this.stock[order.item] ?? 0;
    if (available < order.quantity) {
      console.log(`Inventory: ${order.item} is out of stock`);
      this.mediator?.notify(this, "outOfStock", order);
      return;
    }

    this.stock[order.item] = available - order.quantity;
    console.log(`Inventory: reserved ${order.quantity}x ${order.item}`);
    this.mediator?.notify(this, "itemsReserved", order);
  }

  getStock(item: string): number {
    return this.stock[item] ?? 0;
  }
}

export class Email extends Component {
  readonly sent: string[] = [];

  send(to: string, subject: string) {
    this.sent.push(subject);
    console.log(`Email: "${subject}" sent to ${to}`);
  }
}

// All the checkout workflow lives in one place
export class CheckoutMediator implements Mediator {
  constructor(
    private readonly checkout: Checkout,
    private readonly payment: Payment,
    private readonly inventory: Inventory,
    private readonly email: Email,
  ) {
    [checkout, payment, inventory, email].forEach((c) => c.setMediator(this));
  }

  notify(_sender: Component, event: CheckoutEvent, order: Order) {
    switch (event) {
      case "orderPlaced":
        this.payment.charge(order);
        break;
      case "paymentCharged":
        this.inventory.reserve(order);
        break;
      case "itemsReserved":
        this.email.send(order.email, `Order ${order.id} confirmed`);
        break;
      case "outOfStock":
        this.payment.refund(order);
        this.email.send(order.email, `Order ${order.id} cancelled`);
        break;
    }
  }
}

// Example usage
export function main() {
  const checkout = new Checkout();
  const payment = new Payment();
  const inventory = new Inventory({ keyboard: 1 });
  const email = new Email();
  new CheckoutMediator(checkout, payment, inventory, email);

  const order: Order = {
    id: "A-100",
    item: "keyboard",
    quantity: 1,
    amount: 49,
    email: "john@example.com",
  };

  checkout.placeOrder(order); // charged, reserved, confirmed
  checkout.placeOrder({ ...order, id: "A-101" }); // charged, out of stock, refunded

  console.log("Emails:", email.sent);
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
