import { NextResponse } from "next/server";

const API = process.env.API_URL ?? "http://127.0.0.1:8010/api";

export async function proxy(path: string, request: Request, method = "POST") {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  const authorization = request.headers.get("authorization");
  if (authorization) headers.Authorization = authorization;

  try {
    const response = await fetch(`${API}${path}`, {
      method,
      headers,
      body: method === "GET" ? undefined : await request.text(),
      cache: "no-store",
    });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "The studio desk is not reachable right now." }, { status: 502 });
  }
}
