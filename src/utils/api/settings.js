import instance from "./index";

// Settings → Notifications (backend rentals/notification_settings.py): the
// caller's manager notifications and their company's tenant reminders.
export const getNotificationSettings = async () => {
  const res = await instance.get("/api/settings/notifications/");
  return res.data;
};

export const updateNotificationSettings = async (changes) => {
  const res = await instance.patch("/api/settings/notifications/", changes);
  return res.data;
};

// Change the sign-in mobile after verifying it with the WhatsApp code
// (sendSignupCode / verifySignupCode in ./auth give the phone_token).
export const changeMobile = async ({ mobile, phoneToken }) => {
  const res = await instance.post("/api/profile/mobile/", { mobile, phone_token: phoneToken });
  return res.data;
};
