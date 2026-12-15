import express from "express";
import { checkDBconnection } from "../middlewares/checkDBconnection.js";
import authRouter from "./auth.routes.js";
import messageRouter from "./message.routes.js";
import userRouter from "./user.routes.js";

const apiRouter = express.Router();

apiRouter.use(checkDBconnection);
apiRouter.use("/auth", authRouter);
apiRouter.use("/message", messageRouter);
apiRouter.use("/user", userRouter);

export default apiRouter;
