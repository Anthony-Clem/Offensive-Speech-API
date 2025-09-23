import "dotenv/config";
import cors from "cors";
import express from "express";
import { limiter } from "./middlewares/limiter.middleware.js";
import { checkerController } from "./controllers/checker.controller.js";

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cors());

app.use(limiter());

app.post("/", checkerController);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
