import { render } from "@testing-library/react";
import InitialsAvatar, { initialsOf } from "./InitialsAvatar";

test("first name and family name, skipping a leading ال / Al-", () => {
  expect(initialsOf("Bilal Khaled Abdullah")).toEqual(["B", "A"]);
  expect(initialsOf("Fahad Al-Mutairi")).toEqual(["F", "M"]);
  expect(initialsOf("ASMAA M M ALMUTAIRI")).toEqual(["A", "M"]);
  expect(initialsOf("فهد المطيري")).toEqual(["ف", "م"]);
  expect(initialsOf("  محمد   مصطفى ")).toEqual(["م", "م"]);
  expect(initialsOf("Sara")).toEqual(["S"]);
  expect(initialsOf("Omar Ali")).toEqual(["O", "A"]);
  expect(initialsOf("")).toEqual([]);
});

test("each Arabic initial is its own element so the letters don't join", () => {
  const { container } = render(<InitialsAvatar name="مدير تجريبي" />);
  const letters = [...container.firstChild.children].map((el) => el.textContent);
  expect(letters).toEqual(["م", "ت"]);
});
