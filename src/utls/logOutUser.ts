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

  window.dispatchEvent(new Event('clean:authChanged'));

  const isLocalhost = window.location.hostname.includes("localhost");
  const protocol = window.location.protocol;
  const port = window.location.port ? `:${window.location.port}` : "";

  const hostParts = window.location.hostname.split(".");
  const hasSubdomain = isLocalhost
    ? hostParts.length > 1
    : hostParts.length > 2;

  const baseDomain = isLocalhost ? `localhost${port}` : "clean.kg";

  const currentLocale = window.location.pathname.split("/")[1] || "ky";

  if (hasSubdomain) {
    window.location.href = `${protocol}//${baseDomain}/${currentLocale}`;
  } else {
    window.location.href = `/${currentLocale}`;
  }

};