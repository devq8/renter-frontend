import instance from "./index";

// Manager profile and settings (backend rentals/APIs/profile.py). These stay
// live for demo accounts: completing the profile is how they get approved.

export const getProfile = async () => {
  const res = await instance.get("/api/profile/");
  return res.data;
};

export const updateProfile = async (changes) => {
  const res = await instance.patch("/api/profile/", changes);
  return res.data;
};

export const getPayoutBanks = async () => {
  const res = await instance.get("/api/profile/banks/");
  return res.data;
};

export const uploadProfileDocument = async ({
  documentType,
  file,
  expireDate,
  onProgress,
}) => {
  const form = new FormData();
  form.append("document_type", documentType);
  form.append("file", file);
  if (expireDate) form.append("expire_date", expireDate);
  const res = await instance.post("/api/profile/documents/", form, {
    onUploadProgress: onProgress
      ? (e) => e.total && onProgress(Math.round((e.loaded / e.total) * 100))
      : undefined,
  });
  return res.data;
};

// Account activation: locks the company details and tells Warba staff.
export const submitActivation = async () => {
  const res = await instance.post("/api/profile/activation/submit/");
  return res.data;
};

export const deleteProfileDocument = async (id) => {
  await instance.delete(`/api/profile/documents/${id}/`);
};

export const changePassword = async ({ currentPassword, newPassword }) => {
  const res = await instance.post("/api/profile/password/", {
    current_password: currentPassword,
    new_password: newPassword,
  });
  return res.data;
};
