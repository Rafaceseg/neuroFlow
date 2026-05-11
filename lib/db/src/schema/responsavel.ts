import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usuarioTable } from "./usuario";

export const responsavelTable = pgTable("responsavel", {
  id: integer("id").primaryKey().references(() => usuarioTable.id, { onDelete: "cascade" }),
  cpf: varchar("cpf", { length: 14 }).unique(),
  telefone: varchar("telefone", { length: 20 }),
});

export const insertResponsavelSchema = createInsertSchema(responsavelTable);
export type InsertResponsavel = z.infer<typeof insertResponsavelSchema>;
export type Responsavel = typeof responsavelTable.$inferSelect;
