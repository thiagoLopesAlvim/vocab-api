import "dotenv/config";
import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { getWords } from "./services/words.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Render/Vercel ficam atrás de proxy: necessário para o rate limit identificar o IP real
app.set("trust proxy", 1);

// CORS: por padrão libera tudo; em produção pode restringir via ALLOWED_ORIGINS
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length ? allowedOrigins : "*",
    methods: ["GET"],
  })
);

// Rate limit: protege a cota da IA contra abuso
app.use(
  "/ask",
  rateLimit({
    windowMs: 60 * 1000,
    limit: Number(process.env.RATE_LIMIT_PER_MINUTE || 20),
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Muitas requisições. Tente novamente em instantes." },
  })
);

app.get("/", (_req, res) => {
  res.json({
    name: "vocab-api",
    endpoints: {
      "GET /ask": "Retorna uma lista de palavras em inglês ({ word, description, useCase })",
      "GET /ask?level=beginner|intermediate|advanced&count=1..10": "Parâmetros opcionais",
      "GET /health": "Health check",
    },
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

app.get("/ask", async (req, res) => {
  const level = ["beginner", "intermediate", "advanced"].includes(req.query.level)
    ? req.query.level
    : "beginner";
  const count = Math.min(Math.max(parseInt(req.query.count, 10) || 5, 1), 10);

  try {
    const { words, source } = await getWords({ level, count });
    res.set("X-Words-Source", source);
    res.set("Access-Control-Expose-Headers", "X-Words-Source");
    res.json(words);
  } catch (err) {
    console.error("[/ask] erro inesperado:", err);
    res.status(500).json({ error: "Não foi possível gerar as palavras." });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`vocab-api rodando em http://localhost:${PORT}`);
  });
}

export default app;
