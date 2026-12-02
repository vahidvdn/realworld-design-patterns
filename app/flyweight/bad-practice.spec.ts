import { BadMapView, main } from "./bad-practice";
import { IconLoader } from "./flyweight-pattern";

describe("Flyweight Pattern bad practice", () => {
  beforeEach(() => {
    jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("should load a new copy of the icon for every marker", () => {
    const loader = new IconLoader();
    const map = new BadMapView(loader);
    map.addMarker(1, 2, "restaurant");
    map.addMarker(3, 4, "restaurant");

    const [a, b] = map.markers;
    expect(a.icon).not.toBe(b.icon);
    expect(a.icon).toEqual(b.icon); // identical data, duplicated
    expect(loader.loads).toBe(2);
  });

  it("should run the example with one icon per marker", () => {
    main();

    expect(console.log).toHaveBeenCalledWith("Icons loaded:", 100_000);
    expect(console.log).toHaveBeenCalledWith("Icon memory:", "1.9 GB");
    expect(console.log).toHaveBeenCalledWith("Same icon object:", false);
  });
});
