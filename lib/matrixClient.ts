import * as sdk from "matrix-js-sdk";

export type MatrixClient = sdk.MatrixClient;
export type MatrixRoom = sdk.Room;
export type MatrixEvent = sdk.MatrixEvent;
export type RoomMember = sdk.RoomMember;

export interface LoginCredentials {
  homeserverUrl: string;
  username: string;
  password: string;
}

export interface StoredSession {
  homeserverUrl: string;
  userId: string;
  accessToken: string;
  deviceId: string;
}

const SESSION_KEY = "matrix_session";

export function saveSession(session: StoredSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export async function loginWithPassword(
  creds: LoginCredentials
): Promise<{ client: MatrixClient; session: StoredSession }> {
  const client = sdk.createClient({ baseUrl: creds.homeserverUrl });

  const response = await client.login("m.login.password", {
    user: creds.username,
    password: creds.password,
  });

  const session: StoredSession = {
    homeserverUrl: creds.homeserverUrl,
    userId: response.user_id,
    accessToken: response.access_token,
    deviceId: response.device_id,
  };

  const authedClient = sdk.createClient({
    baseUrl: creds.homeserverUrl,
    userId: response.user_id,
    accessToken: response.access_token,
    deviceId: response.device_id,
  });

  return { client: authedClient, session };
}

export function createClientFromSession(session: StoredSession): MatrixClient {
  return sdk.createClient({
    baseUrl: session.homeserverUrl,
    userId: session.userId,
    accessToken: session.accessToken,
    deviceId: session.deviceId,
  });
}

export function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatUserId(userId: string): string {
  return userId.split(":")[0].replace("@", "");
}
