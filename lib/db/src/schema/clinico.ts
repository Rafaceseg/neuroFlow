import { pgTable, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usuarioTable } from "./usuario";

export const clinicoTable = pgTable("clinico", {
  id: integer("id").primaryKey().references(() => usuarioTable.id, { onDelete: "cascade" }),
  registroProfissional: varchar("registro_profissional", { length: 50 }).unique(),
  especialidade: varchar("especialidade", { length: 100 }),
});

export const insertClinicoSchema = createInsertSchema(clinicoTable);
export type InsertClinico = z.infer<typeof insertClinicoSchema>;
export type Clinico = typeof clinicoTable.$inferSelect;
