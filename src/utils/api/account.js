import instance from "./index";

// { is_admin, company_status, is_demo }: is_demo is true while the user's
// company is pending approval. Only an admin can change that status.
export const getAccount = async () => {
  const res = await instance.get("/api/account/");
  return res.data;
};
