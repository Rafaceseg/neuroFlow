import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, usuarioTable, pacienteTable } from "@workspace/db";
import { LoginBody, RegisterBody } from "@workspace/api-zod";
import { signToken } from "../lib/auth";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, senha } = parsed.data;
  const [usuario] = await db.select().from(usuarioTable).where(eq(usuarioTable.email, email));

  if (!usuario) {
    res.status(401).json({ error: "Email ou senha inválidos" });
    return;
  }

  const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
  if (!senhaCorreta) {
    res.status(401).json({ error: "Email ou senha inválidos" });
    return;
  }

  const token = signToken({ userId: usuario.id, tipoUsuario: usuario.tipoUsuario });

  let diagnostico: string | null = null;
  let pontuacaoGame: number | null = null;
  if (usuario.tipoUsuario === "Paciente") {
    const [paciente] = await db.select().from(pacienteTable).where(eq(pacienteTable.id, usuario.id));
    diagnostico = paciente?.diagnostico ?? null;
    pontuacaoGame = paciente?.pontuacaoGame ?? null;
  }

  res.json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      dataNascimento: usuario.dataNascimento,
      tipoUsuario: usuario.tipoUsuario,
      diagnostico,
      pontuacaoGame,
    },
  });
});

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { nome, email, senha, dataNascimento, tipoUsuario } = parsed.data;

  const [existing] = await db.select().from(usuarioTable).where(eq(usuarioTable.email, email));
  if (existing) {
    res.status(409).json({ error: "Email já cadastrado" });
    return;
  }

  const senhaHash = await bcrypt.hash(senha, 12);

  const [usuario] = await db
    .insert(usuarioTable)
    .values({ nome, email, senha: senhaHash, dataNascimento: dataNascimento ?? null, tipoUsuario })
    .returning();

  if (tipoUsuario === "Paciente") {
    await db.insert(pacienteTable).values({ id: usuario.id });
  }

  const token = signToken({ userId: usuario.id, tipoUsuario: usuario.tipoUsuario });

  res.status(201).json({
    token,
    usuario: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      dataNascimento: usuario.dataNascimento,
      tipoUsuario: usuario.tipoUsuario,
      diagnostico: null,
      pontuacaoGame: tipoUsuario === "Paciente" ? 0 : null,
    },
  });
});

export default router;
