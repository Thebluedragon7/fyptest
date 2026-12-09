import { relations, sql } from "drizzle-orm";
import {
  boolean,
  datetime,
  foreignKey,
  int,
  mysqlTable,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const human = mysqlTable(
  "Human",
  {
    id: varchar("id", { length: 191 }).primaryKey(),
    name: varchar("name", { length: 191 }).notNull(),
    age: int("age").notNull(),
    email: varchar("email", { length: 191 }).notNull(),
    phone: varchar("phone", { length: 191 }).notNull(),
    verified: boolean("verified").notNull().default(false),
    password: varchar("password", { length: 191 }).notNull(),
    createdAt: datetime("createdAt", { fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [
    uniqueIndex("Human_email_key").on(table.email),
    uniqueIndex("Human_phone_key").on(table.phone),
  ],
);

export const car = mysqlTable(
  "Car",
  {
    id: varchar("id", { length: 191 }).primaryKey(),
    name: varchar("name", { length: 191 }).notNull(),
    model: varchar("model", { length: 191 }).notNull(),
    image: varchar("image", { length: 191 }).notNull(),
    humanId: varchar("humanId", { length: 191 }),
    createdAt: datetime("createdAt", { fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [
    foreignKey({
      columns: [table.humanId],
      foreignColumns: [human.id],
      name: "Car_humanId_fkey",
    })
      .onDelete("set null")
      .onUpdate("cascade"),
  ],
);

export const token = mysqlTable(
  "Token",
  {
    id: varchar("id", { length: 191 }).primaryKey(),
    refreshToken: varchar("refreshToken", { length: 191 }).notNull(),
    createdAt: datetime("createdAt", { fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`),
    humanId: varchar("humanId", { length: 191 }).notNull(),
  },
  (table) => [
    uniqueIndex("Token_refreshToken_key").on(table.refreshToken),
    uniqueIndex("Token_humanId_key").on(table.humanId),
    foreignKey({
      columns: [table.humanId],
      foreignColumns: [human.id],
      name: "Token_humanId_fkey",
    })
      .onDelete("restrict")
      .onUpdate("cascade"),
  ],
);

export const admin = mysqlTable(
  "Admin",
  {
    id: varchar("id", { length: 191 }).primaryKey(),
    firstName: varchar("firstName", { length: 191 }).notNull(),
    lastName: varchar("lastName", { length: 191 }).notNull(),
    username: varchar("username", { length: 191 }).notNull(),
    password: varchar("password", { length: 191 }).notNull(),
    createdAt: datetime("createdAt", { fsp: 3 }).notNull().default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [uniqueIndex("Admin_username_key").on(table.username)],
);

export const humanRelations = relations(human, ({ many, one }) => ({
  cars: many(car),
  token: one(token, {
    fields: [human.id],
    references: [token.humanId],
  }),
}));

export const carRelations = relations(car, ({ one }) => ({
  human: one(human, {
    fields: [car.humanId],
    references: [human.id],
  }),
}));

export const tokenRelations = relations(token, ({ one }) => ({
  human: one(human, {
    fields: [token.humanId],
    references: [human.id],
  }),
}));

export type Human = typeof human.$inferSelect;
export type NewHuman = typeof human.$inferInsert;
export type Car = typeof car.$inferSelect;
export type NewCar = typeof car.$inferInsert;
export type Token = typeof token.$inferSelect;
export type NewToken = typeof token.$inferInsert;
export type Admin = typeof admin.$inferSelect;
export type NewAdmin = typeof admin.$inferInsert;
