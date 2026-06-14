"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMatrix } from "@/contexts/MatrixContext";
import RoomList from "@/components/RoomList";
import ChatArea from "@/components/ChatArea";
import MembersPanel from "@/components/MembersPanel";

export default function ChatPage() {
  const { userId, isLoading } = useMatrix();
  const router = useRouter();
  const [showMembers, setShowMembers] = useState(true);

  useEffect(() => {
    if (!isLoading && !userId) router.replace("/login");
  }, [userId, isLoading, router]);

  if (isLoading || !userId) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-page)",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            border: "3px solid var(--accent-light)",
            borderTopColor: "var(--accent)",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>در حال اتصال...</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ height: "100%", display: "flex", overflow: "hidden", background: "var(--bg-page)" }}>
      {/* Room list — right side (RTL) */}
      <RoomList />

      {/* Chat area */}
      <ChatArea />

      {/* Toggle members button */}
      <button
        onClick={() => setShowMembers((v) => !v)}
        title={showMembers ? "پنهان کردن اعضا" : "نمایش اعضا"}
        style={{
          position: "absolute",
          top: 14,
          left: showMembers ? 234 : 14,
          background: "var(--bg-surface)",
          border: "1px solid var(--border)",
          borderRadius: 8,
          padding: "5px 10px",
          fontSize: 11,
          color: "var(--text-muted)",
          cursor: "pointer",
          zIndex: 10,
          transition: "left 0.2s",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        {showMembers ? "◂ اعضا" : "▸ اعضا"}
      </button>

      {/* Members panel — left side (RTL) */}
      {showMembers && <MembersPanel />}
    </div>
  );
}
