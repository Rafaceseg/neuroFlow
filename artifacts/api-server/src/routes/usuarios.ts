import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usuarioTable, pacienteTable, responsavelTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/usuarios/me", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [usuario] = await db.select().from(usuarioTable).where(eq(usuarioTable.id, userId));
  if (!usuario) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  let diagnostico: string | null = null;
  let pontuacaoGame: number | null = null;
  if (usuario.tipoUsuario === "Paciente") {
    const [paciente] = await db.select().from(pacienteTable).where(eq(pacienteTable.id, userId));
    diagnostico = paciente?.diagnostico ?? null;
    pontuacaoGame = paciente?.pontuacaoGame ?? null;
  }

  res.json({
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    dataNascimento: usuario.dataNascimento,
    tipoUsuario: usuario.tipoUsuario,
    diagnostico,
    pontuacaoGame,
  });
});

router.get("/usuarios/:id/perfis", requireAuth, async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);

  const [usuario] = await db.select().from(usuarioTable).where(eq(usuarioTable.id, id));
  if (!usuario) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }

  const perfis: object[] = [];

  if (usuario.tipoUsuario === "Responsavel") {
    const pacientes = await db
      .select({ paciente: pacienteTable, usuario: usuarioTable })
      .from(pacienteTable)
      .innerJoin(usuarioTable, eq(pacienteTable.id, usuarioTable.id))
      .where(eq(pacienteTable.idResponsavel, id));

    for (const { paciente, usuario: u } of pacientes) {
      perfis.push({
        id: u.id,
        nome: u.nome,
        email: u.email,
        dataNascimento: u.dataNascimento,
        tipoUsuario: u.tipoUsuario,
        diagnostico: paciente.diagnostico,
        pontuacaoGame: paciente.pontuacaoGame,
      });
    }
  }

  res.json(perfis);
});

export default router;
