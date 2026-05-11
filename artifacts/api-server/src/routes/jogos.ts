import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, jogoTable, desempenhoJogoTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { CreateDesempenhoBody, ListDesempenhoQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/jogos", requireAuth, async (_req, res): Promise<void> => {
  const jogos = await db.select().from(jogoTable);
  res.json(jogos);
});

router.get("/desempenho", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListDesempenhoQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const records = await db
    .select()
    .from(desempenhoJogoTable)
    .where(eq(desempenhoJogoTable.idPaciente, parsed.data.idPaciente))
    .orderBy(desc(desempenhoJogoTable.dataSessao));

  res.json(records);
});

router.post("/desempenho", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDesempenhoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [record] = await db.insert(desempenhoJogoTable).values(parsed.data).returning();
  res.status(201).json(record);
});

export default router;
