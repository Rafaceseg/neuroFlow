import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, planoTerapeuticoTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { CreatePlanoBody, ListPlanosQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/planos", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListPlanosQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { idPaciente, idClinico } = parsed.data;

  const conditions = [];
  if (idPaciente != null) conditions.push(eq(planoTerapeuticoTable.idPaciente, idPaciente));
  if (idClinico != null) conditions.push(eq(planoTerapeuticoTable.idClinico, idClinico));

  const planos = conditions.length
    ? await db.select().from(planoTerapeuticoTable).where(and(...conditions))
    : await db.select().from(planoTerapeuticoTable);

  res.json(planos);
});

router.post("/planos", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePlanoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [plano] = await db.insert(planoTerapeuticoTable).values(parsed.data).returning();
  res.status(201).json(plano);
});

export default router;
