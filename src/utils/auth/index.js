import { configureAuth } from "react-query-auth";
import instance from "../api";
import storage from "../storage";
import jwt_decode from "jwt-decode";
import { setDemoMode } from "../../demo/adapter";

const { useUser, useLogin, useRegister, useLogout, AuthLoader } = configureAuth(
  {
    userFn: () => {
      // YOUR FUNCTION THAT GETS THE USER GOES HERE
      // is token?
      // YES 1) check token expiration
      //     2) if expired, return null
      //     3) if not expired, return user

      const token = storage.getToken();
      if (token) {
        const decoded = jwt_decode(token);

        if (decoded.exp < Date.now() / 1000) {
          console.log("Token is expired!");
          storage.clearToken();
          return null;
        }
        console.log("Token is valid!");
        return decoded;
      }
      console.log("Token is not available!");
      return null;
    },
    loginFn: async ({ remember = true, ...credentials }) => {
      // YOU FUNCTION FOR LOGIN HERE

      // Check if token is expired. If so, clear it
      const savedToken = storage.getToken();
      if (savedToken) {
        const decoded = jwt_decode(savedToken);
        if (decoded.exp < Date.now() / 1000) {
          console.log("Token is expired!");
          storage.clearToken();
        }
      }
      const response = await instance.post("api/auth/signin/", credentials);
      const newToken = response.data.token;
      storage.setToken(newToken, { remember });
      // Return the decoded user so react-query-auth populates the user cache
      // synchronously. Without this, useUser() serves a stale `null` on the
      // first navigation and Layout bounces back to /signin.
      return jwt_decode(newToken);
    },
    registerFn: async (credentials) => {
      // YOUR FUNCTION FOR SIGNUP HERE
      const response = await instance.post("api/auth/signup/", credentials);
      const token = response.data.token;
      storage.setToken(token);
      return jwt_decode(token);
    },
    logoutFn: () => {
      // YOUR FUNCTION FOR LOGOUT HERE
      storage.clearToken();
      setDemoMode(false);
    },
  }
);
export { useUser, useLogin, useRegister, useLogout, AuthLoader };
