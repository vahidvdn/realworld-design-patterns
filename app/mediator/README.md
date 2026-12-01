# 🛒 Mediator Pattern

![mediator-design-pattern](../../assets/mediator-pattern.png)

## 💡 Use Case

The Mediator pattern **reduces direct dependencies between objects**. Instead of calling each other, components only talk to a **mediator**, which decides who should react and how.

When to use the Mediator pattern:

- Many components need to collaborate, and they end up calling each other directly
- Changing one component forces changes in others
- You want to reuse or test a component on its own

In this example, we build an e-commerce **checkout**. When an order is placed, the payment is charged, the items are reserved in the inventory, and a confirmation email is sent. If the item is out of stock, the payment is refunded and a cancellation email is sent instead.

## ❌ Bad Practice

Every component holds references to the others and calls them directly:

```ts
export class BadCheckout {
  constructor(private readonly payment: BadPayment) {}

  placeOrder(order: Order) {
    this.payment.charge(order); // a.1
  }
}

export class BadPayment {
  constructor(
    readonly method: string,
    private readonly inventory: BadInventory,
    private readonly email: BadEmail,
  ) {
    inventory.payment = this; // circular dependency
  }

  charge(order: Order) {
    if (this.inventory.reserve(order)) { // a.2
      this.email.send(order.email, `Order ${order.id} confirmed`); // a.4
    }
  }
}

export class BadInventory {
  payment?: BadPayment;

  reserve(order: Order): boolean {
    if (/* out of stock */) {
      this.payment?.refund(order); // a.3: calls back into Payment
      this.email.send(order.email, `Order ${order.id} cancelled`);
      return false;
    }
    // ...
  }
}
```

Now a new requirement comes in: **add PayPal for express checkout**. Looks harmless:

```ts
const email = new BadEmail();
const inventory = new BadInventory({ keyboard: 1 }, email);
const card = new BadPayment("card", inventory, email);
const checkout = new BadCheckout(card);

// New: PayPal for express checkout
const paypal = new BadPayment("paypal", inventory, email); // silently replaces inventory.payment!
const expressCheckout = new BadCheckout(paypal);

checkout.placeOrder(order); // out of stock
// Payment (card): charged 49 EUR
// Inventory: keyboard is out of stock
// Payment (paypal): refunded 49 EUR   ❌ paid by card, refunded via PayPal
```

### 🔥 Why This Is Bad

1. **Every component calls the others directly**: a spaghetti of dependencies (even a circular one between `Payment` and `Inventory`)
2. **Change one, touch all of them**: adding a second payment method broke refunds inside `Inventory`, a class we never touched
3. **Hard to reuse or test in isolation**: you can't create a `Payment` without an `Inventory` and an `Email`

## ✅ Good Practice

Components only know the mediator. They just **notify** it about what happened:

```ts
export interface Mediator {
  notify(sender: Component, event: CheckoutEvent, order: Order): void;
}

export abstract class Component {
  protected mediator?: Mediator;

  setMediator(mediator: Mediator) {
    this.mediator = mediator;
  }
}

export class Checkout extends Component {
  placeOrder(order: Order) {
    this.mediator?.notify(this, "orderPlaced", order);
  }
}

export class Payment extends Component {
  charge(order: Order) {
    // charge the customer...
    this.mediator?.notify(this, "paymentCharged", order);
  }

  refund(order: Order) {
    // ...
  }
}

export class Inventory extends Component {
  reserve(order: Order) {
    if (/* out of stock */) {
      this.mediator?.notify(this, "outOfStock", order);
      return;
    }
    // reserve items...
    this.mediator?.notify(this, "itemsReserved", order);
  }
}
```

The whole checkout workflow lives in **one place**, the mediator:

```ts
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
```

### 🧼 Clean Usage (Client Code)

```ts
const checkout = new Checkout();
new CheckoutMediator(checkout, new Payment(), new Inventory({ keyboard: 1 }), new Email());

checkout.placeOrder(order); // charged → reserved → "Order A-100 confirmed"
checkout.placeOrder({ ...order, id: "A-101" }); // charged → out of stock → refunded → "Order A-101 cancelled"
```

Adding a new step (e.g. `Invoice`) means adding one component and one `case` in the mediator. No other component changes.

## ⚠️ Things to Keep in Mind

- The mediator can grow into a **god object** that knows too much. Keep it focused on coordination, and leave the actual work to the components.
- Mediator vs [Observer](../observer/): with Observer, subscribers react independently to events. With Mediator, one central object decides **who** reacts and **in which order**.
