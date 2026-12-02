export type IconType = "restaurant" | "hotel" | "gas-station";

const EMOJIS: Record<IconType, string> = {
  restaurant: "🍔",
  hotel: "🏨",
  "gas-station": "⛽",
};

export const ICON_SIZE_KB = 20;

// The heavy object: an icon image (~20 KB each)
export class Icon {
  constructor(
    readonly type: IconType,
    readonly emoji: string,
  ) {}
}

// Loads icon images (from disk or network), and counts how many it loaded
export class IconLoader {
  loads = 0;

  load(type: IconType): Icon {
    this.loads++;
    return new Icon(type, EMOJIS[type]);
  }

  memoryKb(): number {
    return this.loads * ICON_SIZE_KB;
  }
}

// The flyweight factory: loads each icon ONCE, then hands out the shared copy
export class IconFactory {
  private readonly icons = new Map<IconType, Icon>();

  constructor(private readonly loader: IconLoader) {}

  get(type: IconType): Icon {
    let icon = this.icons.get(type);
    if (!icon) {
      icon = this.loader.load(type);
      this.icons.set(type, icon);
    }
    return icon;
  }
}

// A marker only keeps what is unique to it (lat, lng) + a reference to a shared icon
export class Marker {
  constructor(
    readonly lat: number,
    readonly lng: number,
    readonly icon: Icon,
  ) {}
}

export class MapView {
  readonly markers: Marker[] = [];

  constructor(private readonly iconFactory: IconFactory) {}

  addMarker(lat: number, lng: number, type: IconType) {
    this.markers.push(new Marker(lat, lng, this.iconFactory.get(type)));
  }
}

export function formatSize(kb: number): string {
  if (kb >= 1024 * 1024) return `${(kb / 1024 / 1024).toFixed(1)} GB`;
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

const TYPES: IconType[] = ["restaurant", "hotel", "gas-station"];

// Example usage
export function main() {
  const loader = new IconLoader();
  const map = new MapView(new IconFactory(loader));

  for (let i = 0; i < 100_000; i++) {
    map.addMarker(52.52 + i * 0.0001, 13.4 + i * 0.0001, TYPES[i % 3]);
  }

  console.log("Markers:", map.markers.length);
  console.log("Icons loaded:", loader.loads); // ✅ 3
  console.log("Icon memory:", formatSize(loader.memoryKb())); // ✅ 60 KB
  console.log(
    "Same icon object:",
    map.markers[0].icon === map.markers[3].icon, // ✅ true
  );
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
