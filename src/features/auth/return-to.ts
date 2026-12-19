import { routes } from "@/config/routes";

export function authReturnTo(value: unknown) {
  if (typeof value !== "string" || value.length > 500 || !/^\/(?![\\/])/.test(value)) {
    return routes.invitations;
  }

  const site = "https://apnaite.local";
  try {
    const url = new URL(value, site);
    const supported =
      url.pathname === routes.home ||
      url.pathname === routes.invitations ||
      url.pathname === routes.dashboard ||
      url.pathname === routes.myInvitations ||
      /^\/manage\/[0-9a-f-]{36}$/.test(url.pathname) ||
      /^\/designs\/[a-z0-9-]+\/customize$/.test(url.pathname);

    if (url.origin === site && supported) return url.pathname + url.search + url.hash;
  } catch {
    // When the destination is invalid, the host can choose a design from the catalogue.
  }

  return routes.invitations;
}

/** The sign-in page, coming back to `returnTo` afterwards. */
export function signInHref(returnTo: string) {
  return routes.signIn + "?returnTo=" + encodeURIComponent(returnTo);
}
