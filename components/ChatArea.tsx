"use client";

import { useState, useEffect, useRef } from "react";
import { useMatrix } from "@/contexts/MatrixContext";
import { formatTimestamp, formatUserId } from "@/lib/matrixClient";
import type { MatrixEvent } from "@/lib/matrixClient";

// ─── Attachment preview in bubble ────────────────────────────────────────────

function AttachmentBubble({
  content,
  isMe,
  getMediaUrl,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: Record<string, any>;
  isMe: boolean;
  getMediaUrl: (mxc: string, w?: number, h?: number) => string | null;
}) {
  const { msgtype, body, url, info } = content as {
    msgtype: string;
    body: string;
    url?: string;
    info?: { size?: number; mimetype?: string };
  };

  const httpUrl = url ? getMediaUrl(url) : null;

  if (msgtype === "m.image" && httpUrl) {
    return (
      <div style={{ maxWidth: 260 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={httpUrl}
          alt={body}
          style={{
            maxWidth: "100%",
            maxHeight: 200,
            borderRadius: 8,
            display: "block",
            cursor: "pointer",
          }}
          onClick={() => window.open(httpUrl, "_blank")}
        />
        <div style={{ fontSize: 11, marginTop: 4, opacity: 0.7, wordBreak: "break-all" }}>{body}</div>
      </div>
    );
  }

  if (msgtype === "m.video" && httpUrl) {
    return (
      <div style={{ maxWidth: 280 }}>
        <video
          src={httpUrl}
          controls
          style={{ maxWidth: "100%", maxHeight: 180, borderRadius: 8, display: "block" }}
        />
        <div style={{ fontSize: 11, marginTop: 4, opacity: 0.7 }}>{body}</div>
      </div>
    );
  }

  if (msgtype === "m.audio" && httpUrl) {
    return (
      <div style={{ minWidth: 200 }}>
        <audio src={httpUrl} controls style={{ width: "100%" }} />
        <div style={{ fontSize: 11, marginTop: 4, opacity: 0.7 }}>{body}</div>
      </div>
    );
  }

  // Generic file
  const sizeLabel = info?.size
    ? info.size > 1024 * 1024
      ? `${(info.size / 1024 / 1024).toFixed(1)} MB`
      : `${(info.size / 1024).toFixed(0)} KB`
    : "";

  return (
    <a
      href={httpUrl ?? "#"}
      target="_blank"
      rel="noopener noreferrer"
      download={body}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 8,
        background: isMe ? "rgba(255,255,255,0.15)" : "var(--bg-surface-2)",
        border: isMe ? "none" : "1px solid var(--border)",
        color: isMe ? "white" : "var(--text-primary)",
        textDecoration: "none",
        minWidth: 180,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: isMe ? "rgba(255,255,255,0.2)" : "var(--bg-active)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={isMe ? "white" : "var(--accent)"} strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180 }}>
          {body}
        </div>
        {sizeLabel && (
          <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>{sizeLabel}</div>
        )}
      </div>
    </a>
  );
}

// ─── Single message bubble ────────────────────────────────────────────────────

function MessageBubble({
  event,
  myUserId,
  getMediaUrl,
}: {
  event: MatrixEvent;
  myUserId: string;
  getMediaUrl: (mxc: string, w?: number, h?: number) => string | null;
}) {
  const type = event.getType();

  if (type === "m.room.member") {
    const content = event.getContent();
    const sender = formatUserId(event.getSender() ?? "");
    const membership = content.membership as string;
    const label = membership === "join" ? "وارد شد" : membership === "leave" ? "خارج شد" : membership;
    return (
      <div style={{ textAlign: "center", fontSize: 11, color: "var(--text-muted)", padding: "4px 0", userSelect: "none" }}>
        ── {sender} {label} ──
      </div>
    );
  }

  if (type !== "m.room.message") return null;

  const content = event.getContent() as Record<string, unknown>;
  const msgtype = content.msgtype as string;
  const body = (content.body as string) || "";
  const sender = event.getSender() ?? "";
  const isMe = sender === myUserId;
  const ts = event.getTs();
  const isTextMessage = msgtype === "m.text" || msgtype === "m.notice";

  return (
    <div
      className="fade-in"
      style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start", marginBottom: 12 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 6,
          marginBottom: 3,
          flexDirection: isMe ? "row-reverse" : "row",
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: isMe ? "var(--accent)" : "var(--text-secondary)" }}>
          {isMe ? "شما" : formatUserId(sender)}
        </span>
        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatTimestamp(ts)}</span>
      </div>

      {isTextMessage ? (
        <div
          style={{
            maxWidth: "65%",
            padding: "9px 13px",
            borderRadius: isMe ? "14px 4px 14px 14px" : "4px 14px 14px 14px",
            background: isMe ? "var(--accent)" : "var(--bg-surface)",
            color: isMe ? "white" : "var(--text-primary)",
            fontSize: 14,
            lineHeight: 1.5,
            boxShadow: "var(--shadow-sm)",
            border: isMe ? "none" : "1px solid var(--border)",
            wordBreak: "break-word",
          }}
        >
          {body}
        </div>
      ) : (
        <AttachmentBubble content={content} isMe={isMe} getMediaUrl={getMediaUrl} />
      )}
    </div>
  );
}

// ─── File preview chip (before sending) ──────────────────────────────────────

function FilePreview({ file, onRemove }: { file: File; onRemove: () => void }) {
  const isImage = file.type.startsWith("image/");
  const previewUrl = isImage ? URL.createObjectURL(file) : null;
  const sizeLabel = file.size > 1024 * 1024
    ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
    : `${(file.size / 1024).toFixed(0)} KB`;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        background: "var(--bg-active)",
        borderRadius: 8,
        border: "1px solid var(--accent-light)",
        marginBottom: 8,
        position: "relative",
      }}
    >
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={previewUrl} alt={file.name} style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6 }} />
      ) : (
        <div style={{ width: 40, height: 40, background: "var(--accent)", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--text-primary)" }}>
          {file.name}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{sizeLabel}</div>
      </div>
      <button
        onClick={onRemove}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "var(--text-muted)",
          fontSize: 18,
          lineHeight: 1,
          padding: "0 2px",
          flexShrink: 0,
        }}
      >
        ×
      </button>
    </div>
  );
}

// ─── Main ChatArea ────────────────────────────────────────────────────────────

export default function ChatArea() {
  const { activeRoom, messages, sendMessage, sendFile, getMediaUrl, userId } = useMatrix();
  const [input, setInput] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (sending || !activeRoom) return;
    if (!pendingFile && !input.trim()) return;
    setSending(true);
    setUploadProgress(null);
    try {
      if (pendingFile) {
        setUploadProgress(0);
        await sendFile(pendingFile);
        setPendingFile(null);
        setUploadProgress(null);
      }
      if (input.trim()) {
        await sendMessage(input.trim());
        setInput("");
        if (textareaRef.current) {
          textareaRef.current.style.height = "40px";
        }
      }
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPendingFile(file);
    e.target.value = "";
  };

  if (!activeRoom) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "var(--bg-page)", gap: 12 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--bg-active)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>یک اتاق انتخاب کنید</p>
      </div>
    );
  }

  const canSend = !sending && (!!input.trim() || !!pendingFile);

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, background: "var(--bg-page)" }}>
      {/* Room header */}
      <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg-surface)", display: "flex", alignItems: "center", gap: 10, boxShadow: "var(--shadow-sm)" }}>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "var(--accent)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
          {activeRoom.name?.[0]?.toUpperCase() || "#"}
        </div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)" }}>{activeRoom.name}</div>
          <div style={{ fontSize: 11, color: "var(--text-muted)", direction: "ltr" }}>{activeRoom.roomId}</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 13, paddingTop: 32 }}>
            هنوز پیامی نیست. اولین نفر باشید!
          </div>
        )}
        {messages.map((event, i) => (
          <MessageBubble key={event.getId() ?? i} event={event} myUserId={userId ?? ""} getMediaUrl={getMediaUrl} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", background: "var(--bg-surface)" }}>
        {/* File preview */}
        {pendingFile && (
          <FilePreview file={pendingFile} onRemove={() => setPendingFile(null)} />
        )}

        {/* Upload progress */}
        {uploadProgress !== null && (
          <div style={{ marginBottom: 8 }}>
            <div style={{ height: 3, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
              <div style={{ height: "100%", background: "var(--accent)", width: `${uploadProgress}%`, transition: "width 0.3s" }} />
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 3 }}>در حال آپلود...</div>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
          {/* Attach button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
            title="ارسال فایل"
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              border: "1px solid var(--border-strong)",
              background: pendingFile ? "var(--bg-active)" : "var(--bg-surface-2)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              color: pendingFile ? "var(--accent)" : "var(--text-muted)",
              transition: "all 0.15s",
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
          </button>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            style={{ display: "none" }}
            onChange={handleFileChange}
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt"
          />

          {/* Text input */}
          <textarea
            ref={textareaRef}
            className="sama-input"
            placeholder="پیام بنویسید... (Enter برای ارسال)"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "40px";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
            onKeyDown={handleKeyDown}
            rows={1}
            style={{ resize: "none", minHeight: 40, maxHeight: 120, lineHeight: "1.5", flex: 1 }}
          />

          {/* Send button */}
          <button
            className="sama-btn"
            onClick={handleSend}
            disabled={!canSend}
            style={{ height: 40, padding: "0 18px", flexShrink: 0 }}
          >
            {sending ? (
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "spin 0.8s linear infinite" }}>
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                </svg>
              </span>
            ) : "ارسال"}
          </button>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}
