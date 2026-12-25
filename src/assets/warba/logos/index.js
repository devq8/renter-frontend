// Warba logos, one per language: colour for light surfaces, reverse for dark
// ones (the navy bars, dark mode).
import brand from "../../../config/brand";
import arColor from "./logo-ar-color-h.png";
import enColor from "./logo-en-color-h.png";
import arReverse from "./logo-ar-reverse-h.png";
import enReverse from "./logo-en-reverse-h.png";

export const logoColor = (en) => (en ? enColor : arColor);
export const logoReverse = (en) => (en ? enReverse : arReverse);
export const logoAlt = (en) => (en ? brand.name.en : brand.name.ar);
