CREATE TABLE "RewardPageSetting" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "wallpaperPath" TEXT NOT NULL DEFAULT '/reward-wallpaper.jpg',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardPageSetting_pkey" PRIMARY KEY ("id")
);
