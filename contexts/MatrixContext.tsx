"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { ClientEvent, RoomEvent, SyncState } from "matrix-js-sdk";
import type { MatrixClient, MatrixEvent, Room } from "matrix-js-sdk";
import type { StoredSession } from "@/lib/matrixClient";
import {
  loginWithPassword,
  createClientFromSession,
  saveSession,
  loadSession,
  clearSession,
  type LoginCredentials,
} from "@/lib/matrixClient";

interface MatrixContextValue {
  client: MatrixClient | null;
  userId: string | null;
  rooms: Room[];
  activeRoom: Room | null;
  messages: MatrixEvent[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  login: (creds: LoginCredentials) => Promise<void>;
  logout: () => void;
  selectRoom: (room: Room) => void;
  sendMessage: (body: string) => Promise<void>;
  sendFile: (file: File) => Promise<void>;
  getMediaUrl: (mxcUrl: string, width?: number, height?: number) => string | null;
  createRoom: (name: string, isPrivate: boolean) => Promise<void>;
  inviteUser: (userId: string) => Promise<void>;
  kickUser: (userId: string) => Promise<void>;
}

const MatrixContext = createContext<MatrixContextValue | null>(null);

// matrix-js-sdk uses complex intersection types in its EventHandlerMap;
// TypeScript resolves indexed access on those to `never`, so we use a
// lightweight shim that preserves the correct runtime behaviour.
type SimpleEmitter = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on(event: string, listener: (...args: any[]) => void): void;
};

export function MatrixProvider({ children }: { children: ReactNode }) {
  const [client, setClient] = useState<MatrixClient | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<MatrixEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clientRef = useRef<MatrixClient | null>(null);
  const activeRoomIdRef = useRef<string | null>(null);

  const startClient = useCallback(async (c: MatrixClient, session: StoredSession) => {
    clientRef.current = c;
    setClient(c);
    setUserId(session.userId);
    setIsSyncing(true);

    const emitter = c as unknown as SimpleEmitter;

    emitter.on(ClientEvent.Sync, (state: SyncState) => {
      if (state === SyncState.Prepared) {
        setIsSyncing(false);
      }
      // Update rooms after every completed sync so notification counts are current.
      // UnreadNotifications is only emitted on Room objects (not re-emitted by
      // the client), so Syncing is the reliable signal that counts are final.
      if (state === SyncState.Prepared || state === SyncState.Syncing) {
        setRooms([...c.getRooms()]);
      }
    });

    emitter.on(ClientEvent.Room, () => {
      setRooms([...c.getRooms()]);
    });

    emitter.on(RoomEvent.Timeline, (event: MatrixEvent, room: Room | undefined) => {
      if (!room) return;
      if (room.roomId === activeRoomIdRef.current) {
        setMessages((prev) => [...prev, event]);
        c.sendReadReceipt(event).catch(() => {});
      }
    });

    emitter.on(RoomEvent.MyMembership, () => {
      setRooms([...c.getRooms()]);
    });

    // Dynamic import keeps this out of the SSR bundle; pre-load WASM from a
    // known public path so Turbopack doesn't mangle the import.meta.url inside
    // matrix-sdk-crypto-wasm.
    try {
      const { initAsync } = await import("@matrix-org/matrix-sdk-crypto-wasm");
      await initAsync(new URL("/matrix_sdk_crypto_wasm_bg.wasm", location.origin));
      await c.initRustCrypto({
        useIndexedDB: true,
        // Namespace the store per-device so changing device ID never causes a mismatch.
        cryptoDatabasePrefix: `${session.userId}:${session.deviceId}:`,
      });
    } catch (e) {
      console.warn("[Matrix] E2EE init failed — encrypted rooms will be read-only:", e);
    }

    await c.startClient({ initialSyncLimit: 30 });
  }, []);

  useEffect(() => {
    const session = loadSession();
    if (session) {
      const c = createClientFromSession(session);
      startClient(c, session)
        .catch(() => clearSession())
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, [startClient]);

  const login = useCallback(
    async (creds: LoginCredentials) => {
      setError(null);
      setIsLoading(true);
      try {
        const { client: c, session } = await loginWithPassword(creds);
        saveSession(session);
        await startClient(c, session);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Login failed");
      } finally {
        setIsLoading(false);
      }
    },
    [startClient],
  );

  const logout = useCallback(() => {
    clientRef.current?.stopClient();
    clientRef.current = null;
    activeRoomIdRef.current = null;
    clearSession();
    setClient(null);
    setUserId(null);
    setRooms([]);
    setActiveRoom(null);
    setMessages([]);
  }, []);

  const selectRoom = useCallback((room: Room) => {
    activeRoomIdRef.current = room.roomId;
    setActiveRoom(room);
    const timeline = room.getLiveTimeline().getEvents();
    setMessages([...timeline].sort((a, b) => a.getTs() - b.getTs()));
    // Send read receipt for the last event to clear notification count
    const lastEvent = room.getLastLiveEvent() ?? timeline[timeline.length - 1];
    if (lastEvent && clientRef.current) {
      clientRef.current.sendReadReceipt(lastEvent).catch(() => {});
    }
  }, []);

  const sendMessage = useCallback(
    async (body: string) => {
      if (!clientRef.current || !activeRoom) return;
      await clientRef.current.sendTextMessage(activeRoom.roomId, body);
    },
    [activeRoom],
  );

  const sendFile = useCallback(
    async (file: File) => {
      if (!clientRef.current || !activeRoom) return;
      const { content_uri } = await clientRef.current.uploadContent(file, {
        name: file.name,
        type: file.type,
      });
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");
      const isAudio = file.type.startsWith("audio/");
      const msgtype = isImage ? "m.image" : isVideo ? "m.video" : isAudio ? "m.audio" : "m.file";
      await clientRef.current.sendMessage(activeRoom.roomId, {
        msgtype,
        body: file.name,
        url: content_uri,
        info: { size: file.size, mimetype: file.type },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
    },
    [activeRoom],
  );

  const getMediaUrl = useCallback(
    (mxcUrl: string, width?: number, height?: number): string | null => {
      if (!clientRef.current) return null;
      return clientRef.current.mxcUrlToHttp(mxcUrl, width, height) ?? null;
    },
    [],
  );

  const createRoom = useCallback(async (name: string, isPrivate: boolean) => {
    if (!clientRef.current) return;
    await clientRef.current.createRoom({
      name,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      visibility: (isPrivate ? "private" : "public") as any,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      preset: (isPrivate ? "private_chat" : "public_chat") as any,
    });
    setRooms([...clientRef.current.getRooms()]);
  }, []);

  const inviteUser = useCallback(
    async (targetUserId: string) => {
      if (!clientRef.current || !activeRoom) return;
      await clientRef.current.invite(activeRoom.roomId, targetUserId);
    },
    [activeRoom],
  );

  const kickUser = useCallback(
    async (targetUserId: string) => {
      if (!clientRef.current || !activeRoom) return;
      await clientRef.current.kick(activeRoom.roomId, targetUserId);
      setRooms([...clientRef.current.getRooms()]);
    },
    [activeRoom],
  );

  return (
    <MatrixContext.Provider
      value={{
        client,
        userId,
        rooms,
        activeRoom,
        messages,
        isLoading,
        isSyncing,
        error,
        login,
        logout,
        selectRoom,
        sendMessage,
        sendFile,
        getMediaUrl,
        createRoom,
        inviteUser,
        kickUser,
      }}
    >
      {children}
    </MatrixContext.Provider>
  );
}

export function useMatrix() {
  const ctx = useContext(MatrixContext);
  if (!ctx) throw new Error("useMatrix must be used inside MatrixProvider");
  return ctx;
}
