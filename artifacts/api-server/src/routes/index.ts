import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usuariosRouter from "./usuarios";
import diarioRouter from "./diario";
import jogosRouter from "./jogos";
import planosRouter from "./planos";
import escalasRouter from "./escalas";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usuariosRouter);
router.use(diarioRouter);
router.use(jogosRouter);
router.use(planosRouter);
router.use(escalasRouter);

export default router;
