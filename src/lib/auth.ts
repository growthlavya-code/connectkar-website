import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "ck_admin_session";

export type StaffRole =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "CONTENT_WRITER"
  | "CONTENT_EDITOR"
  | "SEO_MANAGER"
  | "SALES_MANAGER"
  | "CRM_EXECUTIVE"
  | "MARKETING_MANAGER"
  | "ANALYST";

export const ALL_STAFF_ROLES: StaffRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "CONTENT_WRITER",
  "CONTENT_EDITOR",
  "SEO_MANAGER",
  "SALES_MANAGER",
  "CRM_EXECUTIVE",
  "MARKETING_MANAGER",
  "ANALYST",
];

export type Permission =
  | "dashboard:view"
  | "blog:read"
  | "blog:write"
  | "blog:publish"
  | "blog:delete"
  | "services:manage"
  | "markets:manage"
  | "work:manage"
  | "seo:manage"
  | "seo:global"
  | "crm:read"
  | "crm:write"
  | "crm:export"
  | "users:manage"
  | "settings:manage"
  | "ai:manage";

const ROLE_PERMISSIONS: Record<StaffRole, Permission[]> = {
  SUPER_ADMIN: [
    "dashboard:view",
    "blog:read",
    "blog:write",
    "blog:publish",
    "blog:delete",
    "services:manage",
    "markets:manage",
    "work:manage",
    "seo:manage",
    "seo:global",
    "crm:read",
    "crm:write",
    "crm:export",
    "users:manage",
    "settings:manage",
    "ai:manage",
  ],
  ADMIN: [
    "dashboard:view",
    "blog:read",
    "blog:write",
    "blog:publish",
    "blog:delete",
    "services:manage",
    "markets:manage",
    "work:manage",
    "seo:manage",
    "seo:global",
    "crm:read",
    "crm:write",
    "crm:export",
    "settings:manage",
    "ai:manage",
  ],
  CONTENT_WRITER: ["dashboard:view", "blog:read", "blog:write"],
  CONTENT_EDITOR: ["dashboard:view", "blog:read", "blog:write", "blog:publish", "work:manage"],
  SEO_MANAGER: ["dashboard:view", "blog:read", "blog:write", "seo:manage", "seo:global", "markets:manage"],
  SALES_MANAGER: ["dashboard:view", "crm:read", "crm:write", "crm:export"],
  CRM_EXECUTIVE: ["dashboard:view", "crm:read", "crm:write"],
  MARKETING_MANAGER: [
    "dashboard:view",
    "blog:read",
    "blog:write",
    "blog:publish",
    "services:manage",
    "markets:manage",
    "work:manage",
    "seo:manage",
    "crm:read",
    "ai:manage",
  ],
  ANALYST: ["dashboard:view", "blog:read", "crm:read"],
};

export function hasPermission(role: string, permission: Permission): boolean {
  const perms = ROLE_PERMISSIONS[role as StaffRole];
  if (!perms) return false;
  return perms.includes(permission);
}

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: StaffRole;
}

function getSecretKey(): Uint8Array {
  const secret =
    process.env.AUTH_SECRET || "connectkar-dev-session-secret-change-in-production-9f8a7b6c5d4e3f2a";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.userId || !payload.email || !payload.role) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name || payload.email),
      role: String(payload.role) as StaffRole,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdminPermission(permission: Permission): Promise<SessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  if (!hasPermission(session.role, permission)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function recordAuditLog(params: {
  session?: SessionPayload | null;
  action: string;
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.session?.userId ?? null,
        userEmail: params.session?.email ?? "system",
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
        metadataJson: JSON.stringify(params.metadata ?? {}),
      },
    });
  } catch {
    // Non-blocking audit logging
  }
}
