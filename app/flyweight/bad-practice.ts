import { formatSize, Icon, IconLoader, IconType } from "./flyweight-pattern";

// Every marker loads its own copy of the icon image
export class BadMarker {
  readonly icon: Icon;

  constructor(
    readonly lat: number,
    readonly lng: number,
    type: IconType,
    loader: IconLoader,
  ) {
    this.icon = loader.load(type); // a.2: same icon, copied again
  }
}

export class BadMapView {
  readonly markers: BadMarker[] = [];

  constructor(private readonly loader: IconLoader) {}

  addMarker(lat: number, lng: number, type: IconType) {
    this.markers.push(new BadMarker(lat, lng, type, this.loader)); // a.1
  }
}

const TYPES: IconType[] = ["restaurant", "hotel", "gas-station"];

export function main() {
  const loader = new IconLoader();
  const map = new BadMapView(loader);

  for (let i = 0; i < 100_000; i++) {
    map.addMarker(52.52 + i * 0.0001, 13.4 + i * 0.0001, TYPES[i % 3]);
  }

  console.log("Markers:", map.markers.length);
  console.log("Icons loaded:", loader.loads); // ❌ 100000 (only 3 different icons!)
  console.log("Icon memory:", formatSize(loader.memoryKb())); // ❌ 1.9 GB
  console.log(
    "Same icon object:",
    map.markers[0].icon === map.markers[3].icon, // ❌ false: two copies of 🍔
  );
}

/* istanbul ignore next */
if (require.main === module) {
  main();
}
