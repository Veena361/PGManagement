export function setAuthCookie(res, token) {
  const name = process.env.COOKIE_NAME || "pg_token";
  const isProd = process.env.NODE_ENV === "production";

  res.cookie(name, token, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookie(res) {
  const name = process.env.COOKIE_NAME || "pg_token";
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie(name, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
  });
}
