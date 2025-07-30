import Cookies from "js-cookie";

export const logOutUser = () => {
  localStorage.removeItem("access");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("phoneNumber");

  const domain = window.location.hostname.includes('localhost') ? undefined : '.clean.kg';

  const cookieOptions = {
    path: '/',
    ...(domain ? { domain } : {}),
  };

  const cookieOptionsApiSubdomain = {
    path: '/',
    domain: 'api.v1.clean.kg', // точный поддомен для sessionid
  };

  Cookies.remove("access_token", cookieOptions);
  Cookies.remove("refresh_token", cookieOptions);
  Cookies.remove("phoneNumber", cookieOptions);
  Cookies.remove("csrftoken", cookieOptions);
  Cookies.remove("sessionid", cookieOptionsApiSubdomain);
  window.location.reload();
};