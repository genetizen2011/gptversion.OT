import { NextResponse } from "next/server";
import { analyzeSequence } from "@/lib/analysis/engine";
import type { AnalysisRequest } from "@/lib/analysis/types";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as AnalysisRequest;

    if (!payload.sequence || typeof payload.sequence !== "string") {
      return NextResponse.json(
        {
          message: "A DNA sequence is required.",
        },
        { status: 400 },
      );
    }

    const result = analyzeSequence(payload.sequence, payload.settings);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Failed to analyze sequence", error);
    return NextResponse.json(
      {
        message: "The analysis engine could not process this request.",
      },
      { status: 500 },
    );
  }
}
