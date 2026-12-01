// Every state handles the same actions, and decides what comes next
export interface OrderState {
  readonly name: string;
  next(order: Order): void;
  cancel(order: Order): void;
}

export class PendingState implements OrderState {
  readonly name = "pending";

  next(order: Order) {
    console.log(`Order ${order.id}: payment received`);
    order.setState(new PaidState());
  }

  cancel(order: Order) {
    console.log(`Order ${order.id}: cancelled before payment`);
    order.setState(new CancelledState());
  }
}

export class PaidState implements OrderState {
  readonly name = "paid";

  next(order: Order) {
    console.log(`Order ${order.id}: shipped`);
    order.setState(new ShippedState());
  }

  cancel(order: Order) {
    console.log(`Order ${order.id}: cancelled, refunding payment`);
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

export class CancelledState implements OrderState {
  readonly name = "cancelled";

  next(order: Order) {
    throw new Error(`Order ${order.id} is cancelled`);
  }

  cancel(order: Order) {
    throw new Error(`Order ${order.id} is already cancelled`);
  }
}

// The context: no status checks, it just delegates to the current state
export class Order {
  private state: OrderState = new PendingState();

  constructor(readonly id: string) {}

  setState(state: OrderState) {
    this.state = state;
  }

  getStatus(): string {
    return this.state.name;
  }

  next() {
    this.state.next(this);
  }

  cancel() {
    this.state.cancel(this);
  }
}

// Example usage
export function main() {
  const order = new Order("A-100");
  order.next(); // pending → paid
  order.next(); // paid → shipped
  console.log("Status:", order.getStatus());

  try {
    order.cancel(); // illegal move, rejected by ShippedState
  } catch (error) {
    console.log("Error:", (error as Error).message);
  }

  const other = new Order("A-101");
  other.cancel(); // pending → cancelled
  console.log("Status:", other.getStatus());
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
