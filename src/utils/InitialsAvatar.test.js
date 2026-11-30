import { render } from "@testing-library/react";
import InitialsAvatar, { initialsOf } from "./InitialsAvatar";

test("first letters of the first two words", () => {
  expect(initialsOf("Bilal Khaled Abdullah")).toEqual(["B", "K"]);
  expect(initialsOf("  محمد   مصطفى ")).toEqual(["م", "م"]);
  expect(initialsOf("")).toEqual([]);
});

test("each Arabic initial is its own element so the letters don't join", () => {
  const { container } = render(<InitialsAvatar name="مدير تجريبي" />);
  const letters = [...container.firstChild.children].map((el) => el.textContent);
  expect(letters).toEqual(["م", "ت"]);
});
