// Warba brand details shown in the UI (footer, activation, deposit and end-contract
// forms, payment-link messages). One place to change them. The footer and the
// activation page prefer the live values from /api/site/footer/ when it answers.
const brand = {
  name: { en: "Warba United", ar: "وربة المتحدة العقارية" },
  email: "info@wuc.com.kw",
  supportEmail: "info@wuc.com.kw",
  instagram_url: "https://www.instagram.com/wuc.com.kw/",
  site: "wuc.com.kw",
  // WhatsApp support, digits only with the country code (the sender in
  // backend users/verify.py).
  whatsapp: "96566600499",
};

export default brand;
