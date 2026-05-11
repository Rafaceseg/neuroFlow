import { pgTable, serial, integer, timestamp, varchar, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pacienteTable } from "./paciente";

export const diarioEmocoesTable = pgTable("diario_emocoes", {
  id: serial("id").primaryKey(),
  idPaciente: integer("id_paciente").notNull().references(() => pacienteTable.id, { onDelete: "cascade" }),
  dataRegistro: timestamp("data_registro", { withTimezone: true }).notNull().defaultNow(),
  sentimento: varchar("sentimento", { length: 50 }),
  descricao: text("descricao"),
});

export const insertDiarioEmocoesSchema = createInsertSchema(diarioEmocoesTable).omit({ id: true, dataRegistro: true });
export type InsertDiarioEmocoes = z.infer<typeof insertDiarioEmocoesSchema>;
export type DiarioEmocoes = typeof diarioEmocoesTable.$inferSelect;
