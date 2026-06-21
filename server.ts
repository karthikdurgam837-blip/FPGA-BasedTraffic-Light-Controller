import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON body parsing with high limit for uploading and transferring base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Helper to get or lazy-initialize Gemini client
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY is not configured in your environment. Please define this variable in your system configuration or secrets manager.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'enterprise-mockup-studio',
        },
      },
    });
  }
  return aiInstance;
}

// 1. Endpoint to generate a new image/logo/background
app.post("/api/generate-image", async (req, res) => {
  try {
    const { prompt, model, size, aspectRatio } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const ai = getGeminiClient();
    
    // Choose model; default to high-quality gemini-3.1-flash-image
    const modelToUse = model || "gemini-3.1-flash-image-preview";
    
    // Map configurations
    const imageConfig: any = {};
    if (aspectRatio) {
      imageConfig.aspectRatio = aspectRatio;
    }
    if (size) {
      imageConfig.imageSize = size; // "512px", "1K", "2K", "4K"
    }

    console.log(`Generating image. Model: ${modelToUse}, Size: ${size || 'default'}, AspectRatio: ${aspectRatio || 'default'}, Prompt: "${prompt}"`);

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: imageConfig,
      }
    });

    // Check for any inlineData parts in the output
    let base64Image = null;
    let textDescription = "";

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
        } else if (part.text) {
          textDescription += part.text;
        }
      }
    }

    if (!base64Image) {
      return res.status(500).json({ 
        error: "No image data returned from Gemini. Please make sure you are using a model that supports image generation and that your prompt is descriptive.",
        rawText: textDescription
      });
    }

    return res.json({
      imageUrl: `data:image/png;base64,${base64Image}`,
      description: textDescription
    });

  } catch (error: any) {
    console.error("Image generation error:", error);
    return res.status(500).json({ 
      error: error.message || "An unexpected error occurred during image generation."
    });
  }
});

// 2. Endpoint to edit/modify an existing image (Inpainting / Style Translation)
app.post("/api/edit-image", async (req, res) => {
  try {
    const { imageBase64, mimeType, prompt, model } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Source image (imageBase64) is required." });
    }
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required to edit the image." });
    }

    const ai = getGeminiClient();
    const modelToUse = model || "gemini-3.1-flash-image-preview";

    // Strip out base64 URL scheme if present
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const cleanMime = mimeType || "image/png";

    console.log(`Editing image using model: ${modelToUse}, Prompt: "${prompt}"`);

    const response = await ai.models.generateContent({
      model: modelToUse,
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType: cleanMime,
            }
          },
          {
            text: prompt,
          }
        ]
      }
    });

    let base64Image = null;
    let textDescription = "";

    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content?.parts || [];
      for (const part of parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
        } else if (part.text) {
          textDescription += part.text;
        }
      }
    }

    if (!base64Image) {
      return res.status(500).json({ 
        error: "No edited image data returned from Gemini.",
        rawText: textDescription
      });
    }

    return res.json({
      imageUrl: `data:image/png;base64,${base64Image}`,
      description: textDescription
    });

  } catch (error: any) {
    console.error("Image editing error:", error);
    return res.status(500).json({ 
      error: error.message || "An unexpected error occurred during image editing."
    });
  }
});

// Integrations & Static asset routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
