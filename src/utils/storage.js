// The JWT lives in localStorage, or in sessionStorage when the user signed in
// without "Remember me" (it then goes away when the browser closes).
const read = (store) => JSON.parse(store.getItem("token") || "null");

const storage = {
  getToken: () => read(localStorage) || read(sessionStorage),
  setToken: (token, { remember = true } = {}) => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
    (remember ? localStorage : sessionStorage).setItem("token", JSON.stringify(token));
  },
  clearToken: () => {
    localStorage.removeItem("token");
    sessionStorage.removeItem("token");
  },
};

export default storage;
