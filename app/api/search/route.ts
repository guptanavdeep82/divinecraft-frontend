import { proxy } from "@/lib/proxy";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") || "";
  return proxy(`/search?q=${encodeURIComponent(query)}`, request, "GET");
}
