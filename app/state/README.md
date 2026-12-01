# 📦 State Pattern

![state-design-pattern](../../assets/state-pattern.jpg)

## 💡 Use Case

The State pattern lets an object **change its behavior when its internal state changes**. Each state is its own class, and the object (the _context_) simply **delegates** to its current state.

When to use the State pattern:

- An object behaves differently depending on its current status
- The same `if/else` (or `switch`) over a status field shows up in many methods
- Only some transitions are legal, and you want each state to enforce its own rules

In this example, we model an e-commerce **Order** that goes through `pending → paid → shipped`, and can be cancelled along the way.

## ❌ Bad Practice

The order keeps a `status` string, and every method checks it:

```ts
export class BadOrder {
  status: OrderStatus = "pending";

  next() {
    if (this.status === "pending") {
      this.status = "paid";
    } else if (this.status === "paid") {
      this.status = "shipped";
    } else if (this.status === "shipped") {
      throw new Error("already shipped");
    } else {
      throw new Error("cancelled");
    }
  }

  cancel() {
    // ...the same if-chain again
  }

  // Someone added this later and forgot the "pending" case...
  ship() {
    if (this.status === "cancelled") throw new Error("cancelled");
    else if (this.status === "shipped") throw new Error("already shipped");
    this.status = "shipped"; // ❌ ships an unpaid order
  }
}

new BadOrder("A-100").ship(); // ship before pay, no error!
```

### 🔥 Why This Is Bad

1. **Status checks copied into every method**: `next()`, `cancel()`, `ship()`, `refund()` all repeat the same if-chain
2. **Illegal moves slip in**: forget one branch and you ship an order that was never paid
3. **New status = edit everything**: adding e.g. `delivered` means touching every method (violates the Open/Closed Principle)

## ✅ Good Practice

Define a common interface, and put the behavior of each status into its own class. Each state decides what comes next:

```ts
export interface OrderState {
  readonly name: string;
  next(order: Order): void;
  cancel(order: Order): void;
}

export class PendingState implements OrderState {
  readonly name = "pending";

  next(order: Order) {
    order.setState(new PaidState());
  }

  cancel(order: Order) {
    order.setState(new CancelledState());
  }
}

export class PaidState implements OrderState {
  readonly name = "paid";

  next(order: Order) {
    order.setState(new ShippedState());
  }

  cancel(order: Order) {
    // refund payment
    order.setState(new CancelledState());
  }
}

export class ShippedState implements OrderState {
  readonly name = "shipped";

  next(order: Order) {
    throw new Error(`Order ${order.id} is already shipped`);
  }

  cancel(order: Order) {
    throw new Error(`Order ${order.id} is shipped and cannot be cancelled`);
  }
}
```

The `Order` (context) has no status checks at all. It just delegates to the current state:

```ts
export class Order {
  private state: OrderState = new PendingState();

  setState(state: OrderState) {
    this.state = state;
  }

  next() {
    this.state.next(this);
  }

  cancel() {
    this.state.cancel(this);
  }
}
```

### 🧼 Clean Usage (Client Code)

```ts
const order = new Order("A-100");

order.next(); // pending → paid
order.next(); // paid → shipped
order.cancel(); // ❌ Error: Order A-100 is shipped and cannot be cancelled
```

Adding a new status (e.g. `DeliveredState`) means adding one class and changing only the state that leads to it.

## ⚠️ Things to Keep in Mind

- For an object with only 2–3 simple states, a plain `if` can be easier to read. Reach for the State pattern when the conditionals start to repeat.
- State vs [Strategy](../strategy-pattern/): both delegate to an object behind an interface. With Strategy, the **client** picks the algorithm. With State, the **states themselves** switch to the next state.
