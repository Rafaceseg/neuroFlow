import { pgTable, serial, integer, timestamp, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { pacienteTable } from "./paciente";
import { jogoTable } from "./jogo";

export const desempenhoJogoTable = pgTable("desempenho_jogo", {
  id: serial("id").primaryKey(),
  idPaciente: integer("id_paciente").notNull().references(() => pacienteTable.id),
  idJogo: integer("id_jogo").notNull().references(() => jogoTable.id),
  pontuacao: integer("pontuacao"),
  tempoGasto: time("tempo_gasto"),
  dataSessao: timestamp("data_sessao", { withTimezone: true }).notNull().defaultNow(),
});

export const insertDesempenhoJogoSchema = createInsertSchema(desempenhoJogoTable).omit({ id: true, dataSessao: true });
export type InsertDesempenhoJogo = z.infer<typeof insertDesempenhoJogoSchema>;
export type DesempenhoJogo = typeof desempenhoJogoTable.$inferSelect;
