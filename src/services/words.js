import { GoogleGenAI } from "@google/genai";
import { readFileSync } from "node:fs";

const fallbackWords = JSON.parse(
  readFileSync(new URL("../data/words.json", import.meta.url), "utf-8")
);

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const LEVEL_PT = {
  beginner: "iniciante (palavras do dia a dia)",
  intermediate: "intermediário",
  advanced: "avançado (palavras menos comuns)",
};

const wordsSchema = {
  type: "array",
  items: {
    type: "object",
    properties: {
      word: { type: "string", description: "Palavra em inglês" },
      description: {
        type: "string",
        description: "Tradução e explicação curta da palavra, em português do Brasil",
      },
      useCase: {
        type: "string",
        description: "Uma frase de exemplo em inglês usando a palavra",
      },
    },
    required: ["word", "description", "useCase"],
  },
};

function isValidWord(w) {
  return (
    w &&
    typeof w.word === "string" &&
    typeof w.description === "string" &&
    typeof w.useCase === "string" &&
    w.word.trim() &&
    w.description.trim() &&
    w.useCase.trim()
  );
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function fromFallback({ level, count }) {
  const byLevel = fallbackWords.filter((w) => w.level === level);
  const pool = byLevel.length >= count ? byLevel : fallbackWords;
  return shuffle(pool)
    .slice(0, count)
    .map(({ word, description, useCase }) => ({ word, description, useCase }));
}

async function fromGemini({ level, count }) {
  // Semente aleatória para variar as palavras a cada chamada
  const seed = Math.random().toString(36).slice(2, 8);
  const interaction = await ai.interactions.create({
    model: MODEL,
    store: false,
    system_instruction:
      "Você é um professor de inglês para brasileiros. Responda apenas com o JSON solicitado.",
    input:
      `Gere ${count} palavras em inglês diferentes e úteis para um estudante de nível ` +
      `${LEVEL_PT[level]}. Varie as classes gramaticais (substantivos, verbos, adjetivos). ` +
      `Para cada palavra, traga a tradução/explicação em português e uma frase de exemplo ` +
      `curta em inglês. Evite palavras óbvias como "hello" ou "cat". Seed: ${seed}.`,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: wordsSchema,
    },
  });

  const parsed = JSON.parse(interaction.output_text ?? "[]");
  const words = Array.isArray(parsed) ? parsed.filter(isValidWord) : [];
  if (!words.length) throw new Error("Resposta da IA vazia ou inválida");
  return words.slice(0, count);
}

/**
 * Retorna palavras geradas pela IA (Gemini). Se não houver chave configurada
 * ou a IA falhar, usa o banco local de palavras como fallback.
 */
export async function getWords({ level = "beginner", count = 5 } = {}) {
  if (ai) {
    try {
      return { words: await fromGemini({ level, count }), source: "gemini" };
    } catch (err) {
      console.warn("[words] Falha no Gemini, usando fallback local:", err.message);
    }
  }
  return { words: fromFallback({ level, count }), source: "local" };
}
