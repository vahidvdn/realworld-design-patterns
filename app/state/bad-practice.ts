export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

// Every method repeats the same if-chain over `status`
export class BadOrder {
  status: OrderStatus = "pending";

  constructor(readonly id: string) {}

  next() {
    if (this.status === "pending") {
      console.log(`Order ${this.id}: payment received`);
      this.status = "paid";
    } else if (this.status === "paid") {
      console.log(`Order ${this.id}: shipped`);
      this.status = "shipped";
    } else if (this.status === "shipped") {
      throw new Error(`Order ${this.id} is already shipped`);
    } else {
      throw new Error(`Order ${this.id} is cancelled`);
    }
  }

  cancel() {
    if (this.status === "pending") {
      console.log(`Order ${this.id}: cancelled before payment`);
      this.status = "cancelled";
    } else if (this.status === "paid") {
      console.log(`Order ${this.id}: cancelled, refunding payment`);
      this.status = "cancelled";
    } else if (this.status === "shipped") {
      throw new Error(`Order ${this.id} is shipped and cannot be cancelled`);
    } else {
      throw new Error(`Order ${this.id} is already cancelled`);
    }
  }

  // Someone added this later and forgot the "pending" case...
  ship() {
    if (this.status === "cancelled") {
      throw new Error(`Order ${this.id} is cancelled`);
    } else if (this.status === "shipped") {
      throw new Error(`Order ${this.id} is already shipped`);
    }
    console.log(`Order ${this.id}: shipped`);
    this.status = "shipped"; // ❌ ships an unpaid order
  }
}

export function main() {
  const order = new BadOrder("A-100");
  order.ship(); // illegal move slips in: ship before pay
  console.log("Status:", order.status);
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
