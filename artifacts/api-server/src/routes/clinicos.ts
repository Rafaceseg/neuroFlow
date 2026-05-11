import { Router, type IRouter } from "express";
import { db, clinicoTable, usuarioTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

router.get("/clinicos", requireAuth, async (req, res): Promise<void> => {
  const clinicos = await db
    .select({
      id: clinicoTable.id,
      nome: usuarioTable.nome,
      email: usuarioTable.email,
      especialidade: clinicoTable.especialidade,
      registroProfissional: clinicoTable.registroProfissional,
    })
    .from(clinicoTable)
    .innerJoin(usuarioTable, eq(clinicoTable.id, usuarioTable.id));

  res.json(clinicos);
});

export default router;
