import { pgTable, serial, integer, varchar, json, text, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pacienteTable } from "./paciente";

export const escalaPsicometricaTable = pgTable("escala_psicometrica", {
  id: serial("id").primaryKey(),
  idPaciente: integer("id_paciente").notNull().references(() => pacienteTable.id),
  tipoEscala: varchar("tipo_escala", { length: 100 }),
  resultadoBruto: json("resultado_bruto"),
  interpretacao: text("interpretacao"),
  dataAplicacao: date("data_aplicacao"),
});

export const insertEscalaPsicometricaSchema = createInsertSchema(escalaPsicometricaTable).omit({ id: true });
export type InsertEscalaPsicometrica = z.infer<typeof insertEscalaPsicometricaSchema>;
export type EscalaPsicometrica = typeof escalaPsicometricaTable.$inferSelect;
