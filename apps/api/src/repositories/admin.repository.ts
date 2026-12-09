import { randomUUID } from "node:crypto";
import { count, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { admin, type NewAdmin } from "../db/schema.js";

export const adminRepository = {
  findAll() {
    return db.select().from(admin).orderBy(desc(admin.createdAt));
  },

  findById(id: string) {
    return db.query.admin.findFirst({
      where: eq(admin.id, id),
    });
  },

  findByUsername(username: string) {
    return db.query.admin.findFirst({
      where: eq(admin.username, username),
    });
  },

  async create(data: Omit<NewAdmin, "id">) {
    const id = randomUUID();
    await db.insert(admin).values({ id, ...data });
    return this.findById(id);
  },

  async update(id: string, data: Partial<NewAdmin>) {
    await db.update(admin).set(data).where(eq(admin.id, id));
    return this.findById(id);
  },

  async delete(id: string) {
    await db.delete(admin).where(eq(admin.id, id));
  },

  async count() {
    const [row] = await db.select({ value: count() }).from(admin);
    return row?.value ?? 0;
  },
};
