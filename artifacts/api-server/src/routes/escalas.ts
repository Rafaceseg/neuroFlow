import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, escalaPsicometricaTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { CreateEscalaBody, ListEscalasQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/escalas", requireAuth, async (req, res): Promise<void> => {
  const parsed = ListEscalasQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const escalas = await db
    .select()
    .from(escalaPsicometricaTable)
    .where(eq(escalaPsicometricaTable.idPaciente, parsed.data.idPaciente))
    .orderBy(desc(escalaPsicometricaTable.dataAplicacao));

  res.json(escalas);
});

router.post("/escalas", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateEscalaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [escala] = await db.insert(escalaPsicometricaTable).values(parsed.data).returning();
  res.status(201).json(escala);
});

export default router;
