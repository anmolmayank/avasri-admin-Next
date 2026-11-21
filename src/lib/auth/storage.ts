/**
 * Admin-specific storage keys prevent this microfrontend from overwriting the
 * existing Vite application's session if both are later served on one origin.
 * This is a compatibility measure, not a security boundary; localStorage remains
 * readable by JavaScript and should eventually be replaced by HttpOnly cookies.
 */
export const ACCESS_TOKEN_STORAGE_KEY = "avasriAdminAccessToken";
export const AUTH_USER_STORAGE_KEY = "avasriAdminUser";

/** Clear the complete Admin browser session on sign-out or rejected credentials. */
export function clearStoredAuthSession(): void {
  window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
}
