import instance from "./index";

// Site-wide settings (backend rentals.SiteFooter, edited in Django admin).
// Public and read-only; reaches the backend in demo mode too.

export const getSiteFooter = async () => {
  const res = await instance.get("/api/site/footer/");
  return res.data;
};
