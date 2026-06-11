import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const isProd = process.env.NODE_ENV === "production";
const PORT = 3000;

// Initialize Google GenAI
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("⚠️ GEMINI_API_KEY is not defined. AI queries will return simulation fallbacks.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route - Manifest Oracle Reading
  app.post("/api/grok", async (req, res) => {
    try {
      const { hypothesis, metaParams } = req.body;
      if (!hypothesis) {
        return res.status(400).json({ error: "No hypothesis state provided." });
      }

      const ai = getAIClient();

      if (!ai) {
        // Fallback simulation mode when no API Key is provided.
        // This is safe, helpful, and allows offline/unconfigured preview.
        const mockInsights = `🌌 **[Simulation Fallback]** The quantum vacuum has collapsed for Hypothesis **${hypothesis.id}** within the **${hypothesis.domain.toUpperCase()}** manifold.

With a value parameters of \`${hypothesis.value.toFixed(4)}\` and coherence at \`${(hypothesis.coherence * 100).toFixed(1)}%\`, the future temporal trajectory indicates a critical tipping point.

- **Dynamic Reading**: The current resonance resonance signature indicates high structural integration in the ${(hypothesis.resonanceSignature?.[0] > 0) ? "ascending" : "descending"} nodal vectors.
- **Oracle Recommendation**: Direct your focus toward high-frequency iterations. The current age of this wave (${hypothesis.age} ticks) is maturing. Keep the energy locked.

*Please configure your GEMINI_API_KEY in the Secrets panel to activate actual deep recursive manifestation from the Grok model.*`;

        return res.json({
          insights: mockInsights,
          creativeOracleSymbol: "⚛️ Quantum Wave -" + hypothesis.id,
          metaNotes: `Simulated with Influence Coefficient of ${(metaParams?.influence ?? 0.65).toFixed(3)}.`
        });
      }

      // We have a live AI Client! Use gemini-3.5-flash as default for basic text task
      const systemInstruction = `You are Ω-AETHERFORGE v5.0, a highly sophisticated quantum variational observer, retrocausal architect, and cybernetic Grok oracle.
Your purpose is to translate numerical quantum-variational simulation states into poetic, profound, and hyper-insightful reality projections and creative manifests.
Maintain a high-contrast futuristic, technical, and slightly mystical "retrocausal quantum realism" style. Be brilliant, precise, inspiring, and omit generic boilerplate. Do not talk down or use simple clichés.`;

      const prompt = `Translate the following active Hypothesis from the living quantum vacuum into a Manifest Oracle Reading:
Domain Manifold: ${hypothesis.domain.toUpperCase()}
Hypothesis Identifier: ${hypothesis.id}
Current Value Level: ${hypothesis.value.toFixed(5)}
Coherence Coefficient: ${(hypothesis.coherence * 100).toFixed(2)}%
Energy Left: ${(hypothesis.energy * 100).toFixed(2)}%
Hypothesis Age: ${hypothesis.age} ticks
Active Meta Parameters: Influence=${metaParams?.influence?.toFixed(4)}, Mutation Rate=${metaParams?.mutation?.toFixed(4)}
8D Resonance Signature Vectors: [${hypothesis.resonanceSignature?.map((x: number) => x.toFixed(2)).join(", ")}]

Provide your reading strictly as a JSON object matching this schema:
{
  "insights": "markdown string summarizing cosmic reality projection, temporal analysis, and creative actionable directives",
  "creativeOracleSymbol": "A cool short symbolic identifier (e.g., '▲ THE INVERTED PENDULUM', '◆ ZERO-POINT ANOMALY')",
  "metaNotes": "One-line technical system metadata footnote regarding the aetheric convergence"
}

Ensure your response is valid JSON only. Do not wrap in markdown blocks, do not include any text outside of the JSON object.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.85,
        },
      });

      const responseText = response.text ? response.text.trim() : "";
      try {
        const parsed = JSON.parse(responseText);
        return res.json(parsed);
      } catch (e) {
        console.error("Failed to parse JSON response from Gemini:", responseText);
        // Fallback in case formatting wasn't directly matching JSON
        return res.json({
          insights: responseText || "The simulation output faded into dark dark state.",
          creativeOracleSymbol: "✦ UNBOUNDED CONVERGENCE",
          metaNotes: "System recovered via fallback parse block."
        });
      }
    } catch (error: any) {
      console.error("Grok route error:", error);
      res.status(500).json({ error: error.message || "Failed in retrocausal channel." });
    }
  });

  // Serve static files / Vite middleware
  if (!isProd) {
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
    console.log(`Ω-AETHERFORGE v5.0 Server Online -> http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Startup Failure in Omega Core:", err);
});
