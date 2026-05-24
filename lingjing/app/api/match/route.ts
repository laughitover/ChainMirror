import { NextRequest, NextResponse } from "next/server";
import { analyzePairing } from "@/lib/analyzers/pairing";
import { getChainDataProvider } from "@/lib/chain-data/mock";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { addressA, addressB } = await req.json();
    if (!addressA || !addressB) {
      return NextResponse.json({ error: "Both addresses are required" }, { status: 400 });
    }

    const provider = getChainDataProvider();
    if (!provider.isValidAddress(addressA) || !provider.isValidAddress(addressB)) {
      return NextResponse.json({ error: "Invalid Ethereum address format" }, { status: 400 });
    }
    if (addressA.toLowerCase() === addressB.toLowerCase()) {
      return NextResponse.json({ error: "Two addresses must be different" }, { status: 400 });
    }

    const pairing = await analyzePairing(addressA, addressB);

    return NextResponse.json(pairing);
  } catch (error: any) {
    console.error("[match] error:", error);
    return NextResponse.json(
      { error: error?.message || "Match failed" },
      { status: 500 }
    );
  }
}
