import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    project: "swiadek-dziejow-milionerzy-1923",
    basePath: "/milionerzy-1923",
    nodeVersion: process.version,
    timestamp: new Date().toISOString(),
  });
}
