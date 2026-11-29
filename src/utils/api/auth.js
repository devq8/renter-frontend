// Sign-up and password-reset calls for the auth screens (backend users/APIs).
// Sign-in and sign-up themselves go through useLogin / useRegister in utils/auth.
import instance from "./index";

// Sign-up, step 1: WhatsApp code to a new number. 409 when the number is already registered.
export function sendSignupCode(phone) {
  return instance.post("/api/auth/send_verification/", { phone });
}

// Resolves to the phone_token that sign-up sends to prove the number was verified (valid 30 minutes).
export function verifySignupCode(phone, code) {
  return instance.post("/api/auth/verify_code/", { phone, code }).then((res) => res.data.phone_token);
}

// Forgot password: WhatsApp code to an existing account's number. 404 when there is no account.
export function sendResetCode(phone) {
  return instance.post("/api/auth/reset_password/send_code/", { phone });
}

// Resolves to { uid, token } for confirmPasswordReset.
export function verifyResetCode(phone, code) {
  return instance.post("/api/auth/reset_password/verify_code/", { phone, code }).then((res) => res.data);
}

export function confirmPasswordReset(uid, token, newPassword) {
  return instance.post(`/api/auth/reset_password_confirm/${uid}/${token}/`, { new_password: newPassword });
}
