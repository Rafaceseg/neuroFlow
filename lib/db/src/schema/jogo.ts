import { pgTable, serial, varchar, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const jogoTable = pgTable("jogo", {
  id: serial("id").primaryKey(),
  nomeJogo: varchar("nome_jogo", { length: 100 }),
  categoria: varchar("categoria", { length: 50 }),
  descricao: text("descricao"),
});

export const insertJogoSchema = createInsertSchema(jogoTable).omit({ id: true });
export type InsertJogo = z.infer<typeof insertJogoSchema>;
export type Jogo = typeof jogoTable.$inferSelect;
