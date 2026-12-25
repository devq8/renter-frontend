import instance from "./index";
import { getUsagePurposes } from "./contracts";

jest.mock("./index", () => ({ __esModule: true, default: { get: jest.fn() } }));

test.each([
  [[{ id: 1 }], [{ id: 1 }]],
  [{ count: 1, next: null, previous: null, results: [{ id: 2 }] }, [{ id: 2 }]],
  [{ data: [{ id: 3 }] }, [{ id: 3 }]],
  [{}, []],
  ["", []],
])("usage purposes are always a list (%p)", async (data, expected) => {
  instance.get.mockResolvedValue({ data });
  await expect(getUsagePurposes()).resolves.toEqual(expected);
});
