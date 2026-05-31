"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import DashboardHeader from "@/app/components/dashboard/header";

type RewardStatus = {
  enabled: boolean;
  isCompleted: boolean;
  canAccess: boolean;
  wallpaperPath: string;
};

export default function RewardPage() {
  const router = useRouter();
  const [status, setStatus] = useState<RewardStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/reward-page", {
          method: "GET",
          credentials: "include",
        });
        const json = await res.json();

        if (res.ok && json.data) {
          setStatus(json.data);
        } else if (json.status === 401) {
          router.push("/auth");
        }
      } catch {
        setStatus(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStatus();
  }, [router]);

  if (loading) {
    return (
      <Box className="flex justify-center items-center min-h-screen">
        <CircularProgress sx={{ color: "#2dacf6" }} />
        <Typography className="ml-3 text-gray-600">読み込み中...</Typography>
      </Box>
    );
  }

  if (!status?.canAccess) {
    return (
      <div className="min-h-screen bg-pink-50">
        <DashboardHeader />
        <Container maxWidth="sm" className="py-10">
          <Paper elevation={0} className="p-6 rounded-lg text-center">
            <Typography variant="h6" className="font-bold mb-3">
              このページは現在アクセスできません
            </Typography>
            <Typography className="text-gray-600 mb-6">
              全スタンプを集め、ページが公開されると表示できます。
            </Typography>
            <Button
              variant="contained"
              onClick={() => router.push("/dashboard")}
            >
              ダッシュボードへ戻る
            </Button>
          </Paper>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-pink-50">
      <DashboardHeader />
      <Container maxWidth="sm" className="py-8">
        <Paper elevation={0} className="overflow-hidden rounded-lg">
          <Box className="bg-gradient-to-r from-pink-600 to-amber-500 text-white p-5 text-center">
            <Typography variant="h6" className="font-bold">
              コンプリート特典
            </Typography>
            <Typography variant="body2">
              スマホ背景画像をダウンロードできます
            </Typography>
          </Box>
          <Box className="p-5">
            <Box className="relative mx-auto mb-5 w-full max-w-[320px] aspect-[9/16] overflow-hidden rounded-lg bg-gray-100 shadow">
              <Image
                src={status.wallpaperPath}
                alt="スマホ背景画像"
                fill
                className="object-cover"
                sizes="320px"
                priority
              />
            </Box>
            <Button
              component="a"
              href={status.wallpaperPath}
              download
              fullWidth
              variant="contained"
              startIcon={<DownloadIcon />}
              sx={{
                backgroundColor: "#db2777",
                "&:hover": { backgroundColor: "#be185d" },
              }}
            >
              画像をダウンロード
            </Button>
          </Box>
        </Paper>
      </Container>
    </div>
  );
}
