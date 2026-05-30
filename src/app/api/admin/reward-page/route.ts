import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/nextAuth";
import { z } from "zod";
import {
  getRewardPageSetting,
  updateRewardPageSettingEnabled,
} from "@/app/lib/rewardPageSetting";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function isAdmin() {
  const session = await getServerSession(authOptions);
  return Boolean(
    session?.user?.publicId &&
      session.user.email === process.env.NEXT_PUBLIC_ADMIN_EMAIL,
  );
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized", status: 401 },
        { status: 401 },
      );
    }

    const setting = await getRewardPageSetting();
    return NextResponse.json({ data: setting, status: 200 });
  } catch (err) {
    console.error("Failed to fetch reward page setting:", err);
    return NextResponse.json(
      { message: "Internal Server Error", status: 500 },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized", status: 401 },
        { status: 401 },
      );
    }

    const schema = z.object({
      enabled: z.boolean(),
    });
    const body = schema.parse(await req.json());

    const setting = await updateRewardPageSettingEnabled(body.enabled);

    return NextResponse.json({ data: setting, status: 200 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Validation error", status: 400 },
        { status: 400 },
      );
    }

    console.error("Failed to update reward page setting:", err);
    return NextResponse.json(
      { message: "Internal Server Error", status: 500 },
      { status: 500 },
    );
  }
}
