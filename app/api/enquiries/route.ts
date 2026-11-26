import { NextResponse } from "next/server";

const API = process.env.API_URL ?? "http://127.0.0.1:8010/api";

export async function POST(request: Request) {
  const body = await request.text();
  try {
    const response = await fetch(`${API}/enquiries`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body,
    });
    const text = await response.text();
    return new NextResponse(text, {
      status: response.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "The studio desk is not reachable right now." }, { status: 502 });
  }
}
