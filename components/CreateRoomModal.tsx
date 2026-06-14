"use client";

import { useState } from "react";
import { useMatrix } from "@/contexts/MatrixContext";

interface Props {
  onClose: () => void;
}

export default function CreateRoomModal({ onClose }: Props) {
  const { createRoom } = useMatrix();
  const [name, setName] = useState("");
  const [isPrivate, setIsPrivate] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreate = async () => {
    if (!name.trim()) { setError("نام اتاق الزامی است"); return; }
    setLoading(true);
    setError("");
    try {
      await createRoom(name.trim(), isPrivate);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ساخت اتاق");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(15,23,42,0.4)",
        backdropFilter: "blur(2px)",
      }}
    >
      <div
        style={{
          background: "var(--bg-surface)",
          borderRadius: 16,
          boxShadow: "var(--shadow-md)",
          width: "100%",
          maxWidth: 400,
          padding: "28px 28px 24px",
          margin: 16,
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: "var(--text-primary)" }}>ساخت اتاق جدید</h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
              fontSize: 20,
              lineHeight: 1,
              padding: "2px 6px",
              borderRadius: 6,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Room name */}
          <div>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 6 }}>
              نام اتاق
            </label>
            <input
              className="sama-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="مثلاً: عمومی"
              autoFocus
            />
          </div>

          {/* Visibility */}
          <div>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-secondary)", marginBottom: 8 }}>
              نوع اتاق
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { label: "خصوصی", value: true },
                { label: "عمومی", value: false },
              ].map((opt) => (
                <button
                  key={String(opt.value)}
                  type="button"
                  onClick={() => setIsPrivate(opt.value)}
                  style={{
                    flex: 1,
                    padding: "9px 0",
                    borderRadius: 8,
                    border: `2px solid ${isPrivate === opt.value ? "var(--accent)" : "var(--border-strong)"}`,
                    background: isPrivate === opt.value ? "var(--bg-active)" : "var(--bg-surface-2)",
                    color: isPrivate === opt.value ? "var(--accent)" : "var(--text-secondary)",
                    fontWeight: isPrivate === opt.value ? 700 : 500,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    fontFamily: "inherit",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              style={{
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: 8,
                padding: "10px 14px",
                fontSize: 13,
                color: "#dc2626",
              }}
            >
              {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button className="sama-btn-ghost" onClick={onClose} style={{ flex: 1 }}>
              انصراف
            </button>
            <button
              className="sama-btn"
              onClick={handleCreate}
              disabled={loading}
              style={{ flex: 1 }}
            >
              {loading ? "در حال ساخت..." : "ساخت اتاق"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
