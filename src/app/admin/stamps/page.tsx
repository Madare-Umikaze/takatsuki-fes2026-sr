"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function AdminStampPage() {
  type StampWithEmail = {
    userId: number | string;
    email: string;
    stamp1: boolean | null;
    stamp2: boolean | null;
    stamp3: boolean | null;
    stamp4: boolean | null;
    stamp5: boolean | null;
    inner1: boolean;
    inner2: boolean;
    inner3: boolean;
    inner4: boolean;
    inner5: boolean;
  };
  const [data, setData] = useState<StampWithEmail[]>([]);
  const [originalData, setOriginalData] = useState<StampWithEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [rewardEnabled, setRewardEnabled] = useState(false);
  const [rewardSaving, setRewardSaving] = useState(false);
  const [rewardErrorMessage, setRewardErrorMessage] = useState("");
  const router = useRouter();
  const { data: session, status } = useSession();
  const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  useEffect(() => {
    if (status === "loading") {
      return;
    }

    if (!session || !session.user?.publicId) {
      router.push("/auth");
      return;
    }
    if (session.user.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
      return;
    }

    fetch("/api/admin/stamps", { credentials: "include" })
      .then(async (response) => {
        const res = await response.json().catch(() => null);
        if (!response.ok || res?.status !== 200) {
          throw new Error(res?.message ?? "スタンプ情報の取得に失敗しました");
        }
        return res;
      })
      .then((res) => {
        setErrorMessage("");
        setData(res.data);
        setOriginalData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
        setErrorMessage(err.message);
        setTimeout(() => {
          router.push("/dashboard");
        }, 3000);
      });

    fetch("/api/admin/reward-page", { credentials: "include" })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(body?.message ?? "設定の取得に失敗しました");
        }
        return body;
      })
      .then((res) => {
        setRewardErrorMessage("");
        if (res.status === 200 && res.data) {
          setRewardEnabled(res.data.enabled);
        }
      })
      .catch((err) => {
        console.error(err);
        setRewardErrorMessage("設定の取得に失敗しました");
      });
  }, [ADMIN_EMAIL, router, session, status]);

  const handleReset = () => {
    setData(originalData);
    setSearchTerm("");
  };

  const handleSort = () => {
    const sortedData = data.filter((user) => {
      return [1, 2, 3, 4, 5].every(
        (i) => user[`stamp${i}` as keyof StampWithEmail] === true,
      );
    });
    setData(sortedData);
  };

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setData(originalData);
      return;
    }
    const filteredData = originalData.filter((user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setData(filteredData);
  };

  const handleRewardToggle = async () => {
    setRewardSaving(true);
    try {
      const nextEnabled = !rewardEnabled;
      const response = await fetch("/api/admin/reward-page", {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled: nextEnabled }),
      });
      const res = await response.json().catch(() => null);

      if (response.ok && res?.status === 200 && res.data) {
        setRewardEnabled(res.data.enabled);
      } else {
        alert(res?.message ?? "設定の更新に失敗しました");
      }
    } catch (err) {
      console.error(err);
      alert("設定の更新に失敗しました");
    } finally {
      setRewardSaving(false);
    }
  };

  if (loading) return <p className="p-4">読み込み中...</p>;

  return errorMessage ? (
    <div className="p-4">
      <h1 className="text-red-500 text-xl">{errorMessage}</h1>
    </div>
  ) : (
    <div className="p-6">
      <button
        onClick={() => router.push("/admin/rand")}
        className="mb-4 bg-gray-200 text-black hover:bg-gray-300 px-4 py-2 rounded border border-gray-300"
      >
        抽選管理画面に移動
      </button>
      <span className="mx-2"></span>
      <button
        onClick={() => router.push("/admin/createUser")}
        className="mb-4 bg-gray-200 text-black hover:bg-gray-300 px-4 py-2 rounded border border-gray-300"
      >
        アカウント作成画面に移動
      </button>
      <h1 className="text-2xl font-bold mb-4">スタンプ管理画面</h1>
      <div className="mb-5 p-4 bg-white rounded border border-gray-300">
        <h2 className="text-lg font-bold mb-2">コンプリート特典ページ</h2>
        <p className="text-sm text-gray-700 mb-3">
          公開中にすると、全スタンプを集めたユーザーだけが /reward にアクセスできます。
        </p>
        {rewardErrorMessage && (
          <p className="text-sm text-red-600 mb-3">{rewardErrorMessage}</p>
        )}
        <button
          onClick={handleRewardToggle}
          disabled={rewardSaving}
          className={`px-5 py-2 rounded border-2 border-gray-soft text-white ${
            rewardEnabled
              ? "bg-green-600 hover:bg-green-700"
              : "bg-gray-500 hover:bg-gray-600"
          } disabled:opacity-60`}
        >
          {rewardSaving
            ? "保存中..."
            : rewardEnabled
              ? "公開中"
              : "非公開"}
        </button>
      </div>
      <div className="flex gap-5 pb-5">
        <button
          onClick={handleReset}
          className="px-5 py-2 bg-white text-black rounded border-2 border-gray-soft hover:bg-gray-400"
        >
          リセット
        </button>
        <button
          onClick={handleSort}
          className="px-5 py-2 bg-blue-500 text-white rounded border-2 border-gray-soft hover:bg-blue-600"
        >
          全所持ソート
        </button>
      </div>
      <div className="flex gap-3 pb-5">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-2 py-1 bg-white text-black rounded border-2 border-gray-soft"
          placeholder="Email検索"
        />
        <button
          onClick={handleSearch}
          className="px-3 py-1 bg-white text-black rounded border-2 border-gray-soft hover:bg-gray-400"
        >
          検索
        </button>
      </div>
      <table className="table-auto border w-full text-sm">
        <thead>
          <tr>
            {[
              <th key="email" className="border px-2 py-1">
                Email
              </th>,
              <th key="userId" className="border px-2 py-1">
                UserId
              </th>,
              ...[1, 2, 3, 4, 5].map((i) => (
                <th key={`s${i}`} className="border px-2 py-1">
                  Stamp{i}
                </th>
              )),
              ...[1, 2, 3, 4, 5].map((i) => (
                <th key={`i${i}`} className="border px-2 py-1">
                  Inner{i}
                </th>
              )),
            ]}
          </tr>
        </thead>
        <tbody>
          {data.map((user) => (
            <tr key={user.userId}>
              <td className="border text-center">{user.email}</td>
              <td className="border px-2 py-1">{user.userId}</td>
              {[
                ...[1, 2, 3, 4, 5].map((i) => (
                  <td key={`s${i}`} className="border text-center">
                    {user[`stamp${i}` as keyof StampWithEmail] ? "✅" : ""}
                  </td>
                )),
                ...[1, 2, 3, 4, 5].map((i) => (
                  <td key={`in${i}`} className="border text-center">
                    {user[`inner${i}` as keyof StampWithEmail] ? "✅" : ""}
                  </td>
                )),
              ]}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
