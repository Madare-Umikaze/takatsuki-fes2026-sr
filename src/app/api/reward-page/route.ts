import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import client from "@/app/lib/prisma";
import { authOptions } from "@/app/lib/nextAuth";
import { getRewardPageSetting } from "@/app/lib/rewardPageSetting";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.publicId) {
      return NextResponse.json(
        { message: "Unauthorized", status: 401 },
        { status: 401 },
      );
    }

    const [setting, user] = await Promise.all([
      getRewardPageSetting(),
      client.user.findUnique({
        where: { publicId: session.user.publicId },
        include: { stamps: true },
      }),
    ]);

    if (!user) {
      return NextResponse.json(
        { message: "User not found", status: 404 },
        { status: 404 },
      );
    }

    const isCompleted = Boolean(
      user.stamps?.stamp1 &&
        user.stamps.stamp2 &&
        user.stamps.stamp3 &&
        user.stamps.stamp4 &&
        user.stamps.stamp5,
    );

    return NextResponse.json({
      data: {
        enabled: setting.enabled,
        isCompleted,
        canAccess: setting.enabled && isCompleted,
        wallpaperPath: setting.wallpaperPath,
      },
      status: 200,
    });
  } catch (err) {
    console.error("Failed to fetch reward page status:", err);
    return NextResponse.json(
      { message: "Internal Server Error", status: 500 },
      { status: 500 },
    );
  }
}
