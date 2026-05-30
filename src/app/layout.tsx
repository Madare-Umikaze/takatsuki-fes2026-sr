import type { Metadata } from "next";
import "./globals.css";
import AuthContext from "./context/AuthContext";
import AuthGuard from "./components/auth/authGuard";
import { siteMetadataBase } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: "Kansai Univ Stamp",
    template: "%s | Kansai Univ Stamp",
  },
  description: "高槻祭スタンプ企画",
  metadataBase: siteMetadataBase,
  verification: {
    google: "wR5qrns93sYtbayKgnexSK_DF9yyMDBcj5b5rpNIyE4",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "高槻キャンパス祭 2026",
    description: "高槻祭スタンプ企画",
    siteName: "高槻キャンパス祭 2026",
    type: "website",
    url: "/",
    images: [
      {
        url: "/og-image26_5.png",
        width: 1200,
        height: 1200,
        alt: "高槻キャンパス祭 2026",
      },
    ],
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: "高槻キャンパス祭 2026",
    description: "高槻祭スタンプ企画",
    images: ["/og-image26_5.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // const currentUser = await getCurrentUser()
  return (
    <html lang="ja">
      <body>
        <AuthContext>
          <AuthGuard>{children}</AuthGuard>
        </AuthContext>
      </body>
    </html>
  );
}
