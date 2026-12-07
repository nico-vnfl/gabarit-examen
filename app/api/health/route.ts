// /api/health : vérifie que l'app ET la DB marchent (repris de demo-app)
// utilisé par le HEALTHCHECK du Dockerfile et par le déploiement -> pas toucher
import { NextResponse, connection } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function GET() {
  await connection(); // jamais exécuté au build (pas de DB à ce moment-là)
  try {
    await db.execute(sql`SELECT 1`); // petite requête test
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch {
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 503 },
    );
  }
}
