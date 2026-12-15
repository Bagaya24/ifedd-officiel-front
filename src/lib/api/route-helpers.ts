import { NextResponse } from "next/server";

const NO_STORE = { "Cache-Control": "no-store" } as const;

/** Réponse d'erreur uniforme des Route Handlers : `{ detail }` (même forme que FastAPI). */
export function problem(status: number, detail: string): NextResponse {
  return NextResponse.json({ detail }, { status, headers: NO_STORE });
}

export function noStoreJson<T>(data: T, init?: { status?: number }): NextResponse {
  return NextResponse.json(data, { status: init?.status ?? 200, headers: NO_STORE });
}
