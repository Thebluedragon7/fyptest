import { randomUUID } from "node:crypto";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { car, type NewCar } from "../db/schema.js";

export const carRepository = {
  findAll() {
    return db.query.car.findMany({
      with: { human: true },
      orderBy: [desc(car.createdAt)],
    });
  },

  findById(id: string) {
    return db.query.car.findFirst({
      where: eq(car.id, id),
      with: { human: true },
    });
  },

  findByHumanId(humanId: string) {
    return db.query.car.findMany({
      where: eq(car.humanId, humanId),
      with: { human: true },
      orderBy: [desc(car.createdAt)],
    });
  },

  findByIdForHuman(id: string, humanId: string) {
    return db.query.car.findFirst({
      where: and(eq(car.id, id), eq(car.humanId, humanId)),
      with: { human: true },
    });
  },

  async create(data: Omit<NewCar, "id">) {
    const id = randomUUID();
    await db.insert(car).values({ id, ...data });
    return this.findById(id);
  },

  async update(id: string, data: Partial<NewCar>) {
    await db.update(car).set(data).where(eq(car.id, id));
    return this.findById(id);
  },

  async delete(id: string) {
    await db.delete(car).where(eq(car.id, id));
  },

  async count() {
    const [row] = await db.select({ value: count() }).from(car);
    return row?.value ?? 0;
  },
};
