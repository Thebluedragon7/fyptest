import { randomUUID } from "node:crypto";
import { count, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { token } from "../db/schema.js";

export const tokenRepository = {
  findAll() {
    return db.query.token.findMany({
      with: { human: true },
      orderBy: [desc(token.createdAt)],
    });
  },

  findById(id: string) {
    return db.query.token.findFirst({
      where: eq(token.id, id),
    });
  },

  findByRefreshToken(refreshToken: string) {
    return db.query.token.findFirst({
      where: eq(token.refreshToken, refreshToken),
    });
  },

  async upsertForHuman(humanId: string, refreshToken: string) {
    await db
      .insert(token)
      .values({ id: randomUUID(), humanId, refreshToken })
      .onDuplicateKeyUpdate({ set: { refreshToken } });
  },

  async deleteByRefreshToken(refreshToken: string) {
    await db.delete(token).where(eq(token.refreshToken, refreshToken));
  },

  async deleteById(id: string) {
    await db.delete(token).where(eq(token.id, id));
  },

  async deleteByHumanId(humanId: string) {
    await db.delete(token).where(eq(token.humanId, humanId));
  },

  async count() {
    const [row] = await db.select({ value: count() }).from(token);
    return row?.value ?? 0;
  },
};
