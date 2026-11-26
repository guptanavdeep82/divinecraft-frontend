import { NextResponse } from "next/server";

const API = process.env.API_URL ?? "http://127.0.0.1:8010/api";

export async function POST(request: Request) {
  try {
    const response = await fetch(`${API}/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: await request.text(),
    });
    return new NextResponse(await response.text(), {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "The studio desk is not reachable right now." }, { status: 502 });
  }
}
