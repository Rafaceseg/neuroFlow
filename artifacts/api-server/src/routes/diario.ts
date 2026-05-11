import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, diarioEmocoesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { CreateDiarioBody, GetDiarioParams, ListDiarioQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/diario", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListDiarioQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const entries = await db
    .select()
    .from(diarioEmocoesTable)
    .where(eq(diarioEmocoesTable.idPaciente, parsed.data.idPaciente))
    .orderBy(desc(diarioEmocoesTable.dataRegistro));

  res.json(entries);
});

router.post("/diario", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDiarioBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [entry] = await db.insert(diarioEmocoesTable).values(parsed.data).returning();
  res.status(201).json(entry);
});

router.get("/diario/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetDiarioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .select()
    .from(diarioEmocoesTable)
    .where(eq(diarioEmocoesTable.id, params.data.id));

  if (!entry) {
    res.status(404).json({ error: "Registro não encontrado" });
    return;
  }

  res.json(entry);
});

router.delete("/diario/:id", requireAuth, async (req, res): Promise<void> => {
  const params = GetDiarioParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [entry] = await db
    .delete(diarioEmocoesTable)
    .where(eq(diarioEmocoesTable.id, params.data.id))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Registro não encontrado" });
    return;
  }

  res.sendStatus(204);
});

export default router;
