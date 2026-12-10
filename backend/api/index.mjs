import { handleRequest } from "../lib/handler.mjs";

export default async function handler(req, res) {
  const url = new URL(req.url || "/", `https://${req.headers.host || "localhost"}`);
  const forwarded = url.searchParams.get("__path");

  if (forwarded !== null) {
    url.searchParams.delete("__path");
    const qs = url.searchParams.toString();
    const clean = forwarded.replace(/^\/+/, "");
    req.url = `/api${clean ? `/${clean}` : ""}${qs ? `?${qs}` : ""}`;
  }

  return handleRequest(req, res);
}
