// Shared by the proxy and the server code, so it stays free of server-only imports.

export const LOGIN_PATH = "/admin/login";
export const FORGOT_PASSWORD_PATH = "/admin/forgot-password";
export const RESET_PASSWORD_PATH = "/admin/reset-password";
// Target of the password reset email: verifies the link, then opens RESET_PASSWORD_PATH.
export const CONFIRM_PATH = "/admin/auth/confirm";

// Turns the admin preview off (app/admin/preview/exit): harmless, so it works even after the session expired.
export const PREVIEW_EXIT_PATH = "/admin/preview/exit";

// Reachable without a session.
export const PUBLIC_ADMIN_PATHS: readonly string[] = [LOGIN_PATH, FORGOT_PASSWORD_PATH, CONFIRM_PATH, PREVIEW_EXIT_PATH];
