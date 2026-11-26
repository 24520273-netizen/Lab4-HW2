import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getProfiles,
  getSwipes,
  createSwipe,
  deleteSwipe
} from "./swipeApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  };
}

describe("Swipe API Client", () => {
  it("GET profiles uses the correct endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse([{ id: "p1" }])
    );

    vi.stubGlobal("fetch", fetchMock);

    const profiles = await getProfiles();

    expect(profiles).toEqual([{ id: "p1" }]);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/profiles$/);
  });

  it("GET history uses the correct endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse([])
    );

    vi.stubGlobal("fetch", fetchMock);

    expect(await getSwipes()).toEqual([]);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/swipes$/);
  });

  it("POST swipe sends validated fields only", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ _id: "a1", profileId: "p1", type: "LIKE" }, 201)
    );

    vi.stubGlobal("fetch", fetchMock);

    await createSwipe("p1", "LIKE");

    const options = fetchMock.mock.calls[0][1];

    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual({
      profileId: "p1",
      type: "LIKE"
    });
  });

  it("DELETE swipe uses the persisted ID", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockResponse({ undone: true })
    );

    vi.stubGlobal("fetch", fetchMock);

    await deleteSwipe("abc123");

    expect(fetchMock.mock.calls[0][0]).toMatch(/\/api\/swipe\/abc123$/);
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("reports HTTP errors", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(
      mockResponse({ error: "Duplicate swipe" }, 409)
    ));

    await expect(createSwipe("p1", "LIKE")).rejects.toThrow(
      "Duplicate swipe"
    );
  });

  it("reports network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(
      new TypeError("Failed to fetch")
    ));

    await expect(getProfiles()).rejects.toThrow(
      "Cannot connect to backend"
    );
  });
});