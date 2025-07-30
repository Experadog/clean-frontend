import Cookies from "js-cookie";

export const logOutUser = () => {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh_token");
  Cookies.remove("access_token");
  Cookies.remove("refresh_token");
  window.location.reload();
};