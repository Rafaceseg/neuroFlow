import { pgTable, serial, integer, text, date, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { clinicoTable } from "./clinico";
import { pacienteTable } from "./paciente";

export const statusPlanoEnum = pgEnum("status_plano", ["Ativo", "Concluído", "Suspenso"]);

export const planoTerapeuticoTable = pgTable("plano_terapeutico", {
  id: serial("id").primaryKey(),
  idClinico: integer("id_clinico").notNull().references(() => clinicoTable.id),
  idPaciente: integer("id_paciente").notNull().references(() => pacienteTable.id),
  objetivos: text("objetivos"),
  dataInicio: date("data_inicio"),
  status: statusPlanoEnum("status"),
});

export const insertPlanoTerapeuticoSchema = createInsertSchema(planoTerapeuticoTable).omit({ id: true });
export type InsertPlanoTerapeutico = z.infer<typeof insertPlanoTerapeuticoSchema>;
export type PlanoTerapeutico = typeof planoTerapeuticoTable.$inferSelect;
