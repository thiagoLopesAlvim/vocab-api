import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const raw = JSON.parse(
  readFileSync(new URL("../src/data/words.json", import.meta.url), "utf-8")
);

const strip = ({ word, description, useCase }) => ({ word, description, useCase });

mkdirSync("dist", { recursive: true });

// /ask.json -> 5 palavras no mesmo contrato exato do BFF da aula
writeFileSync("dist/ask.json", JSON.stringify(raw.slice(0, 5).map(strip), null, 2));

for (const level of ["beginner", "intermediate", "advanced"]) {
  const list = raw.filter((w) => w.level === level).map(strip);
  writeFileSync(`dist/${level}.json`, JSON.stringify(list, null, 2));
}

writeFileSync(
  "dist/health.json",
  JSON.stringify({ status: "ok", source: "github-pages", totalWords: raw.length }, null, 2)
);

writeFileSync(
  "dist/index.html",
  `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>vocab-api · Endpoints Públicos</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 680px; margin: 40px auto; padding: 0 20px; color: #0f172a; line-height: 1.6; }
    code, a { color: #4f46e5; font-weight: 600; }
    li { margin-bottom: 8px; }
  </style>
</head>
<body>
  <h1>🧠 vocab-api — API de Palavras em Inglês</h1>
  <p>Endpoints JSON públicos ativos (contrato <code>{ word, description, useCase }</code>):</p>
  <ul>
    <li><a href="./ask.json">GET /ask.json</a> — Lista padrão de palavras</li>
    <li><a href="./beginner.json">GET /beginner.json</a> — Nível iniciante</li>
    <li><a href="./intermediate.json">GET /intermediate.json</a> — Nível intermediário</li>
    <li><a href="./advanced.json">GET /advanced.json</a> — Nível avançado</li>
    <li><a href="./health.json">GET /health.json</a> — Status da API</li>
  </ul>
  <p>Repositório completo (Node.js + Express + Google Gemini): <a href="https://github.com/thiagoLopesAlvim/vocab-api">github.com/thiagoLopesAlvim/vocab-api</a></p>
</body>
</html>`
);

console.log("Static API endpoints generated in dist/");
