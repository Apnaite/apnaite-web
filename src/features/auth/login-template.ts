// Tab-scoped public design slug only. Never store invitation details or edit links.
const key = "apnaite:login-template";

export function rememberTemplate(slug: string | null) {
  try {
    if (slug) sessionStorage.setItem(key, slug);
    else sessionStorage.removeItem(key);
  } catch {
    // Storage may be disabled.
  }
}

export function recentTemplate() {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
