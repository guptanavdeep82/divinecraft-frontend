import { proxy } from "@/lib/proxy";

export function GET(request: Request) {
  return proxy("/account/orders", request, "GET");
}
