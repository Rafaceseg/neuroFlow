import { pgTable, serial, varchar, date, pgEnum, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tipoUsuarioEnum = pgEnum("tipo_usuario", ["Paciente", "Responsavel", "Clinico"]);

export const usuarioTable = pgTable("usuario", {
  id: serial("id").primaryKey(),
  nome: varchar("nome", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  senha: varchar("senha", { length: 255 }).notNull(),
  dataNascimento: date("data_nascimento"),
  tipoUsuario: tipoUsuarioEnum("tipo_usuario").notNull(),
});

export const insertUsuarioSchema = createInsertSchema(usuarioTable).omit({ id: true });
export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type Usuario = typeof usuarioTable.$inferSelect;
