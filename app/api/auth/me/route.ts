import { proxy } from "@/lib/proxy";

export function GET(request: Request) {
  return proxy("/me", request, "GET");
}
