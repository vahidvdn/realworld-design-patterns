import {
  formatSize,
  IconFactory,
  IconLoader,
  main,
  MapView,
} from "./flyweight-pattern";

describe("Flyweight Pattern", () => {
  let loader: IconLoader;
  let factory: IconFactory;

  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
    loader = new IconLoader();
    factory = new IconFactory(loader);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should return the same icon object for the same type", () => {
    expect(factory.get("restaurant")).toBe(factory.get("restaurant"));
  });

  it("should return different icons for different types", () => {
    expect(factory.get("restaurant")).not.toBe(factory.get("hotel"));
    expect(factory.get("hotel").emoji).toBe("🏨");
  });

  it("should load each icon only once", () => {
    factory.get("restaurant");
    factory.get("restaurant");
    factory.get("hotel");

    expect(loader.loads).toBe(2);
  });

  it("should share icons between markers, but keep their own position", () => {
    const map = new MapView(factory);
    map.addMarker(1, 2, "gas-station");
    map.addMarker(3, 4, "gas-station");

    const [a, b] = map.markers;
    expect(a.icon).toBe(b.icon);
    expect([a.lat, a.lng]).toEqual([1, 2]);
    expect([b.lat, b.lng]).toEqual([3, 4]);
  });

  it("should format sizes", () => {
    expect(formatSize(60)).toBe("60 KB");
    expect(formatSize(2048)).toBe("2.0 MB");
    expect(formatSize(2_000_000)).toBe("1.9 GB");
  });

  it("should run the example with only 3 icons loaded", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Markers:", 100_000);
    expect(console.log).toHaveBeenCalledWith("Icons loaded:", 3);
    expect(console.log).toHaveBeenCalledWith("Icon memory:", "60 KB");
    expect(console.log).toHaveBeenCalledWith("Same icon object:", true);
  });
});
