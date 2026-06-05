import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client to avoid crash if API key is not yet configured
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// POST endpoint for TuristX AI Chatbot
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { contents } = req.body;
    if (!contents || !Array.isArray(contents)) {
      return res.status(400).json({ error: "Invalid contents body parameter." });
    }

    const ai = getGeminiClient();
    const systemPrompt = 
      "You are 'TuristX AI', a professional travel tour planner and real-time smart travel assistant " +
      "designed for tourists in Central Asia (Uzbekistan: Bukhara, Samarkand, Khiva, Tashkent, Zaamin, Chimgan/Amirsoy) and worldwide. " +
      "Help tourists find available tours, explain interesting histories of monuments, suggest itineraries, and plan trips. " +
      "Always communicate in the same language as the user's latest query (Russian, Uzbek, or English) " +
      "using elegant, polite, and welcoming phrases. Keep responses structured and neat with clear markdown formatting.";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API server side error: ", error);
    res.status(500).json({ error: error?.message || "Internal server error" });
  }
});

// Configure Vite or Static Production distribution serving
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[TuristX AI Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
