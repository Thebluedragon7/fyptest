import { randomUUID } from "node:crypto";
import { count, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { human, type NewHuman } from "../db/schema.js";

export const humanRepository = {
  findAll() {
    return db.query.human.findMany({
      with: { cars: true },
      orderBy: [desc(human.createdAt)],
    });
  },

  findById(id: string) {
    return db.query.human.findFirst({
      where: eq(human.id, id),
      with: { cars: true },
    });
  },

  findByEmail(email: string) {
    return db.query.human.findFirst({
      where: eq(human.email, email),
    });
  },

  async create(data: Omit<NewHuman, "id">) {
    const id = randomUUID();
    await db.insert(human).values({ id, ...data });
    return this.findById(id);
  },

  async update(id: string, data: Partial<NewHuman>) {
    await db.update(human).set(data).where(eq(human.id, id));
    return this.findById(id);
  },

  async delete(id: string) {
    await db.delete(human).where(eq(human.id, id));
  },

  async count() {
    const [row] = await db.select({ value: count() }).from(human);
    return row?.value ?? 0;
  },
};
