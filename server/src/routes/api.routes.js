import express from "express";
import { checkDBConnection } from "../middlewares/checkDBConnection.js";
import authRouter from "./auth.routes.js";
import messageRouter from "./message.routes.js";
import userRouter from "./user.routes.js";

const apiRouter = express.Router();

apiRouter.use(checkDBConnection);
apiRouter.use("/auth", authRouter);
apiRouter.use("/messages", messageRouter);
apiRouter.use("/users", userRouter);

export default apiRouter;
