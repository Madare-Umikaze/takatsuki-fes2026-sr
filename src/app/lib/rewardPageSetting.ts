import { Prisma } from "@prisma/client";
import client from "@/app/lib/prisma";

const SETTING_ID = 1;
export const DEFAULT_REWARD_WALLPAPER_PATH = "/reward-wallpaper.jpg";

function isPrismaError(err: unknown, code: string) {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === code;
}

export async function getRewardPageSetting() {
  const setting = await client.rewardPageSetting.findUnique({
    where: { id: SETTING_ID },
  });

  if (setting) {
    return setting;
  }

  try {
    return await client.rewardPageSetting.create({
      data: {
        id: SETTING_ID,
        enabled: false,
        wallpaperPath: DEFAULT_REWARD_WALLPAPER_PATH,
      },
    });
  } catch (err) {
    if (isPrismaError(err, "P2002")) {
      const existing = await client.rewardPageSetting.findUnique({
        where: { id: SETTING_ID },
      });
      if (existing) {
        return existing;
      }
    }

    throw err;
  }
}

export async function updateRewardPageSettingEnabled(enabled: boolean) {
  try {
    return await client.rewardPageSetting.update({
      where: { id: SETTING_ID },
      data: { enabled },
    });
  } catch (err) {
    if (isPrismaError(err, "P2025")) {
      return client.rewardPageSetting.create({
        data: {
          id: SETTING_ID,
          enabled,
          wallpaperPath: DEFAULT_REWARD_WALLPAPER_PATH,
        },
      });
    }

    throw err;
  }
}
