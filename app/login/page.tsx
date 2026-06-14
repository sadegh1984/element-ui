"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useMatrix } from "@/contexts/MatrixContext";

export default function LoginPage() {
  const { login, isLoading, error, userId } = useMatrix();
  const router = useRouter();
  const [homeserver, setHomeserver] = useState("https://matrix.org");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (userId) router.replace("/chat");
  }, [userId, router]);

  const handleSubmit = async () => {
    setLocalError("");
    if (!username || !password) {
      setLocalError("نام کاربری و رمز عبور الزامی است");
      return;
    }
    await login({ homeserverUrl: homeserver, username, password });
  };

  const displayError = localError || error;

  return (
    <div
      dir="rtl"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #dbeafe 0%, #bfdbfe 50%, #e0f2fe 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, -apple-system, Tahoma, Arial, sans-serif",
        color: "#1e293b",
        padding: "16px",
        overflow: "auto",
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "16px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
          width: "100%",
          maxWidth: "420px",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "20px 24px",
            borderBottom: "1px solid #e2e8f0",
          }}
        >
          <span
            style={{
              fontSize: "18px",
              fontWeight: "700",
              color: "#1e3a8a",
              letterSpacing: "0.5px",
            }}
          >
            سما سامانه
          </span>
          <Image
            src="/logo-ai.svg"
            alt="سما"
            width={90}
            height={32}
            style={{ height: "32px", width: "auto" }}
          />
        </div>

        {/* Form body */}
        <div style={{ padding: "32px 28px 28px" }}>
          <h2
            style={{
              textAlign: "center",
              fontSize: "20px",
              fontWeight: "600",
              color: "#0f172a",
              marginBottom: "28px",
            }}
          >
            ورود به سامانه
          </h2>

          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Username */}
            <div style={{ position: "relative" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  color: "#64748b",
                  marginBottom: "6px",
                }}
              >
                نام کاربری
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="@username:server.com"
                  autoComplete="username"
                  style={{
                    width: "100%",
                    padding: "11px 44px 11px 14px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#0f172a",
                    background: "#f8fafc",
                    outline: "none",
                    transition: "border-color 0.2s",
                    boxSizing: "border-box",
                    direction: "ltr",
                    textAlign: "right",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                  onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
                />
                <span
                  style={{
                    position: "absolute",
                    right: "13px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                    pointerEvents: "none",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  color: "#64748b",
                  marginBottom: "6px",
                }}
              >
                رمز عبور <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: "100%",
                    padding: "11px 44px 11px 44px",
                    border: "1px solid #cbd5e1",
                    borderRadius: "8px",
                    fontSize: "14px",
                    color: "#0f172a",
                    background: "#f8fafc",
                    outline: "none",
                    transition: "border-color 0.2s",
                    boxSizing: "border-box",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#3b82f6")}
                  onBlur={(e) => (e.target.style.borderColor = "#cbd5e1")}
                />
                <span
                  style={{
                    position: "absolute",
                    right: "13px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                    pointerEvents: "none",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: "absolute",
                    left: "13px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#94a3b8",
                    padding: 0,
                    display: "flex",
                  }}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Forgot password */}
            <div style={{ textAlign: "center", marginTop: "-4px" }}>
              <span style={{ fontSize: "13px", color: "#64748b" }}>رمز عبور خود را فراموش کرده اید؟ </span>
              <button
                type="button"
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "13px",
                  color: "#3b82f6",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                فراموشی رمز عبور
              </button>
            </div>

            {/* Advanced: homeserver */}
            <div>
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "12px",
                  color: "#94a3b8",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: 0,
                }}
              >
                <span>{showAdvanced ? "▾" : "◂"}</span>
                تنظیمات پیشرفته (آدرس سرور)
              </button>
              {showAdvanced && (
                <div style={{ marginTop: "8px" }}>
                  <input
                    type="url"
                    value={homeserver}
                    onChange={(e) => setHomeserver(e.target.value)}
                    placeholder="https://matrix.org"
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "13px",
                      color: "#475569",
                      background: "#f8fafc",
                      outline: "none",
                      boxSizing: "border-box",
                      direction: "ltr",
                    }}
                  />
                </div>
              )}
            </div>

            {/* Error */}
            {displayError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  borderRadius: "8px",
                  padding: "10px 14px",
                  fontSize: "13px",
                  color: "#dc2626",
                  textAlign: "center",
                }}
              >
                {displayError}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "13px",
                background: isLoading
                  ? "#93c5fd"
                  : "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
                color: "white",
                border: "none",
                borderRadius: "8px",
                fontSize: "16px",
                fontWeight: "600",
                cursor: isLoading ? "not-allowed" : "pointer",
                transition: "opacity 0.2s",
                marginTop: "4px",
              }}
            >
              {isLoading ? "در حال اتصال..." : "ورود"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
