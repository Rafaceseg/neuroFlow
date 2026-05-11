import { pgTable, integer, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usuarioTable } from "./usuario";
import { responsavelTable } from "./responsavel";

export const pacienteTable = pgTable("paciente", {
  id: integer("id").primaryKey().references(() => usuarioTable.id, { onDelete: "cascade" }),
  idResponsavel: integer("id_responsavel").references(() => responsavelTable.id),
  diagnostico: text("diagnostico"),
  pontuacaoGame: integer("pontuacao_game").default(0),
});

export const insertPacienteSchema = createInsertSchema(pacienteTable);
export type InsertPaciente = z.infer<typeof insertPacienteSchema>;
export type Paciente = typeof pacienteTable.$inferSelect;
