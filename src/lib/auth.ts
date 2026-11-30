import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const secretEnv = process.env.JWT_SECRET ?? "dev-secret-change-me";
const secret = new TextEncoder().encode(secretEnv);

export interface JwtPayload {
  sub: string; // userId
  workspaceId: string;
  role: "lead" | "member";
}

export async function signToken(payload: JwtPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JwtPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as JwtPayload;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
