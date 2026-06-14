"use client";

import { useState } from "react";
import { useMatrix } from "@/contexts/MatrixContext";
import CreateRoomModal from "./CreateRoomModal";
import Image from "next/image";
import type { Room } from "matrix-js-sdk";

function getRoomName(room: Room, myUserId: string): string {
  const name = room.name;
  if (name && name !== room.roomId) return name;
  const members = room.getJoinedMembers();
  const other = members.find((m) => m.userId !== myUserId);
  return other?.name || room.roomId;
}

function sortRooms(rooms: Room[]): Room[] {
  return [...rooms].sort((a, b) => {
    const na = a.getUnreadNotificationCount();
    const nb = b.getUnreadNotificationCount();
    if (na > 0 && nb === 0) return -1;
    if (na === 0 && nb > 0) return 1;
    return b.getLastActiveTimestamp() - a.getLastActiveTimestamp();
  });
}

function getLastMessage(room: Room): string {
  const events = room.getLiveTimeline().getEvents();
  const last = [...events].reverse().find((e) => e.getType() === "m.room.message");
  if (!last) return "";
  return (last.getContent().body as string) || "";
}

function RoomAvatar({ name }: { name: string }) {
  const letter = name.replace(/^[#@]/, "")[0]?.toUpperCase() || "?";
  const colors = ["#2563eb", "#7c3aed", "#0891b2", "#059669", "#dc2626", "#d97706"];
  const color = colors[letter.charCodeAt(0) % colors.length];
  return (
    <div
      style={{
        width: 36,
        height: 36,
        borderRadius: "50%",
        background: color,
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 14,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      {letter}
    </div>
  );
}

export default function RoomList() {
  const { rooms, activeRoom, selectRoom, userId, isSyncing, logout } = useMatrix();
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = sortRooms(
    rooms.filter((r) =>
      getRoomName(r, userId ?? "").toLowerCase().includes(search.toLowerCase()),
    ),
  );

  return (
    <>
      <div
        style={{
          width: 260,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          background: "var(--bg-surface)",
          borderLeft: "1px solid var(--border)",
          height: "100%",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 16px 12px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <Image src="/logo-ai.svg" alt="سما" width={72} height={24} style={{ height: 24, width: "auto" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {isSyncing && (
              <span style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600 }}>همگام‌سازی...</span>
            )}
            <button
              onClick={logout}
              title="خروج"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text-muted)",
                fontSize: 12,
                padding: "4px 8px",
                borderRadius: 6,
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
            >
              خروج
            </button>
          </div>
        </div>

        {/* User ID */}
        <div
          style={{
            padding: "8px 16px",
            fontSize: 11,
            color: "var(--text-muted)",
            borderBottom: "1px solid var(--border)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            direction: "ltr",
            textAlign: "right",
          }}
          title={userId ?? ""}
        >
          {userId}
        </div>

        {/* Search */}
        <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border)" }}>
          <input
            className="sama-input"
            placeholder="جستجوی اتاق..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: "7px 10px", fontSize: 12 }}
          />
        </div>

        {/* Room list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "32px 16px", color: "var(--text-muted)", fontSize: 13 }}>
              اتاقی یافت نشد
            </div>
          )}
          {filtered.map((room) => {
            const name = getRoomName(room, userId ?? "");
            const lastMsg = getLastMessage(room);
            const isActive = activeRoom?.roomId === room.roomId;
            const unread = room.getUnreadNotificationCount();

            return (
              <button
                key={room.roomId}
                onClick={() => selectRoom(room)}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: isActive ? "var(--bg-active)" : "transparent",
                  border: "none",
                  borderRight: isActive ? "3px solid var(--accent)" : "3px solid transparent",
                  cursor: "pointer",
                  textAlign: "right",
                  transition: "background 0.12s",
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = "var(--bg-hover)"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
              >
                <RoomAvatar name={name} />
                <div style={{ flex: 1, minWidth: 0, textAlign: "right" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: isActive ? 700 : 600,
                        color: isActive ? "var(--accent)" : "var(--text-primary)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {name}
                    </span>
                    {unread > 0 && (
                      <span
                        style={{
                          background: "var(--accent)",
                          color: "white",
                          fontSize: 10,
                          fontWeight: 700,
                          borderRadius: 10,
                          padding: "1px 6px",
                          flexShrink: 0,
                          marginRight: 4,
                        }}
                      >
                        {unread}
                      </span>
                    )}
                  </div>
                  {lastMsg && (
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginTop: 2,
                        direction: "ltr",
                        textAlign: "right",
                      }}
                    >
                      {lastMsg}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Create room */}
        <div style={{ padding: "12px", borderTop: "1px solid var(--border)" }}>
          <button
            className="sama-btn"
            onClick={() => setShowCreate(true)}
            style={{ width: "100%", fontSize: 13 }}
          >
            + اتاق جدید
          </button>
        </div>
      </div>

      {showCreate && <CreateRoomModal onClose={() => setShowCreate(false)} />}
    </>
  );
}
