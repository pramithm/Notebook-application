export const COOKIE_NAME = "nb_auth";

// The cookie holds a hash of the password + secret, so changing either one signs everyone out.
export async function expectedToken(): Promise<string> {
  const pw = process.env.APP_PASSWORD ?? "";
  const secret = process.env.AUTH_SECRET ?? "";
  const data = new TextEncoder().encode(`${pw}::${secret}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
