import { Router } from "express";
import authRouter from "./auth.routes.js";
import noteRouter from "./notes.routes.js";
import userRouter from "./user.routes.js";

const appRouter = Router();

appRouter.use(authRouter);
appRouter.use("/notes", noteRouter);
appRouter.use("/user", userRouter);

export default appRouter;
