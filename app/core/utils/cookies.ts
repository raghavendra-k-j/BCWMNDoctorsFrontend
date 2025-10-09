export function parseCookies(cookieHeader?: string | null) {
  if (!cookieHeader) return {};
  return Object.fromEntries(
    cookieHeader.split(";").map(cookie => {
      const [key, ...val] = cookie.trim().split("=");
      return [key, decodeURIComponent(val.join("="))];
    })
  );
}

export function getCookieValue(cookies: Record<string, string>, key: string) {
  return cookies[key];
}
