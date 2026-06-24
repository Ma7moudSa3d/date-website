import { boolean, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const dateRequests = pgTable("date_requests", {
  id: serial("id").primaryKey(),
  accepted: boolean("accepted").notNull().default(true),
  location: varchar("location", { length: 64 }).notNull(),
  day: varchar("day", { length: 32 }).notNull().default("Thursday"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  userAgent: text("user_agent"),
});
