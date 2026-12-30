import "server-only";

import { createHash, randomBytes } from "node:crypto";

export function hashInvitationToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function createInvitationToken() {
  return randomBytes(32).toString("hex");
}

export function isInvitationToken(value: string) {
  return /^[a-f0-9]{64}$/.test(value);
}
