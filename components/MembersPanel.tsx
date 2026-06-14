"use client";

import { useState } from "react";
import { useMatrix } from "@/contexts/MatrixContext";
import { formatUserId } from "@/lib/matrixClient";

function MemberAvatar({ name }: { name: string }) {
  const letter = name[0]?.toUpperCase() || "?";
  const colors = ["#2563eb", "#7c3aed", "#0891b2", "#059669", "#dc2626", "#d97706"];
  const color = colors[letter.charCodeAt(0) % colors.length];
  return (
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: "50%",
        background: color,
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 12,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {letter}
    </div>
  );
}

export default function MembersPanel() {
  const { activeRoom, userId, inviteUser, kickUser } = useMatrix();
  const [inviteInput, setInviteInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  if (!activeRoom) return null;

  const members = activeRoom.getJoinedMembers();

  const handleInvite = async () => {
    const target = inviteInput.trim();
    if (!target) return;
    setMessage(null);
    setLoading(true);
    try {
      await inviteUser(target);
      setMessage({ text: `دعوت‌نامه ارسال شد`, type: "success" });
      setInviteInput("");
    } catch (err) {
      setMessage({ text: err instanceof Error ? err.message : "خطا در دعوت", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleKick = async (targetId: string) => {
    if (targetId === userId) return;
    setMessage(null);
    setLoading(true);
    try {
      await kickUser(targetId);
      setMessage({ text: `کاربر حذف شد`, type: "success" });
    } catch (err) {
      setMessage({ text: err instanceof Error ? err.message : "خطا در حذف", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        width: 220,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border)",
        height: "100%",
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid var(--border)",
          fontSize: 13,
          fontWeight: 700,
          color: "var(--text-primary)",
        }}
      >
        اعضا ({members.length})
      </div>

      {/* Members */}
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {members.map((member) => {
          const isMe = member.userId === userId;
          const name = member.name || formatUserId(member.userId);
          return (
            <div
              key={member.userId}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 14px",
                position: "relative",
              }}
              className="group"
            >
              <MemberAvatar name={name} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: isMe ? 700 : 500,
                    color: isMe ? "var(--accent)" : "var(--text-primary)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                  title={member.userId}
                >
                  {name}
                  {isMe && (
                    <span style={{ fontSize: 10, color: "var(--text-muted)", marginRight: 4 }}>(شما)</span>
                  )}
                </div>
              </div>
              {!isMe && (
                <button
                  onClick={() => handleKick(member.userId)}
                  disabled={loading}
                  title="حذف از اتاق"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#ef4444",
                    fontSize: 12,
                    padding: "2px 6px",
                    borderRadius: 4,
                    opacity: 0.4,
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={(e) => (e.currentTarget.style.opacity = "0.4")}
                >
                  حذف
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Invite */}
      <div
        style={{
          padding: "12px 14px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)" }}>دعوت کاربر</div>

        {message && (
          <div
            style={{
              fontSize: 11,
              padding: "6px 10px",
              borderRadius: 6,
              background: message.type === "success" ? "#f0fdf4" : "#fef2f2",
              color: message.type === "success" ? "#16a34a" : "#dc2626",
              border: `1px solid ${message.type === "success" ? "#bbf7d0" : "#fecaca"}`,
            }}
          >
            {message.text}
          </div>
        )}

        <input
          className="sama-input"
          placeholder="@user:server.com"
          value={inviteInput}
          onChange={(e) => setInviteInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleInvite()}
          style={{ fontSize: 12, padding: "7px 10px", direction: "ltr" }}
        />
        <button
          className="sama-btn"
          onClick={handleInvite}
          disabled={loading || !inviteInput.trim()}
          style={{ width: "100%", fontSize: 12, padding: "8px" }}
        >
          {loading ? "در حال ارسال..." : "دعوت"}
        </button>
      </div>
    </div>
  );
}
