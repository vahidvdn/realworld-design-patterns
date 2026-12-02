# 📍 Flyweight Pattern

![flyweight-design-pattern](../../assets/flyweight-pattern.png)

## 💡 Use Case

The Flyweight pattern **saves memory by sharing** the heavy, identical part of many objects, instead of copying it into each one.

When to use the Flyweight pattern:

- You create a huge number of similar objects
- Most of their data is the same (and doesn't change)
- Memory usage becomes a problem

In this example, we show **100,000 markers on a map**. There are only 3 kinds of markers (🍔 restaurant, 🏨 hotel, ⛽ gas station), and each icon image is about **20 KB**.

## ❌ Bad Practice

Every marker loads its own copy of the icon:

```ts
export class BadMarker {
  readonly icon: Icon;

  constructor(lat: number, lng: number, type: IconType, loader: IconLoader) {
    this.icon = loader.load(type); // same icon, copied again
  }
}

for (let i = 0; i < 100_000; i++) {
  map.addMarker(lat, lng, "restaurant" /* or hotel, gas-station */);
}
```

```text
Markers: 100000
Icons loaded: 100000     ❌ only 3 different icons!
Icon memory: 1.9 GB      ❌
Same icon object: false
```

### 🔥 Why This Is Bad

1. **Every marker loads its own copy** of the same icon image
2. **100k markers → ~2 GB of duplicates** (100,000 × 20 KB)
3. **The app slows down or crashes**, especially on mobile

## ✅ Good Practice

Split the marker's data in two:

- **Shared (intrinsic)**: the icon image. The same for every 🍔 marker, so it's loaded once and shared.
- **Unique (extrinsic)**: the position (`lat`, `lng`). Small, and different for every marker.

A factory hands out the shared icons:

```ts
export class IconFactory {
  private readonly icons = new Map<IconType, Icon>();

  constructor(private readonly loader: IconLoader) {}

  get(type: IconType): Icon {
    let icon = this.icons.get(type);
    if (!icon) {
      icon = this.loader.load(type); // loaded only the first time
      this.icons.set(type, icon);
    }
    return icon;
  }
}
```

A marker only keeps its position and a **reference** to the shared icon:

```ts
export class Marker {
  constructor(
    readonly lat: number,
    readonly lng: number,
    readonly icon: Icon, // shared, not copied
  ) {}
}
```

### 🧼 Clean Usage (Client Code)

```ts
const map = new MapView(new IconFactory(new IconLoader()));

for (let i = 0; i < 100_000; i++) {
  map.addMarker(lat, lng, "restaurant" /* or hotel, gas-station */);
}
```

```text
Markers: 100000
Icons loaded: 3          ✅
Icon memory: 60 KB       ✅
Same icon object: true
```

## ⚠️ Things to Keep in Mind

- The shared part must be **immutable**. If one marker changed its icon object, every marker using it would change too.
- Flyweight only pays off with **many** objects. For a few hundred markers, it's not worth the extra code.
- Flyweight vs [Singleton](../singleton/): a singleton has exactly **one** instance. A flyweight factory keeps **one instance per key** (here, one per icon type).
