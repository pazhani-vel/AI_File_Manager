import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import multer from "multer";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const STORAGE_DIR = path.join(process.cwd(), "storage");

// Ensure storage directory exists
async function ensureDir(dir: string) {
  try {
    await fs.access(dir);
  } catch {
    await fs.mkdir(dir, { recursive: true });
  }
}

async function startServer() {
  // Initial setup
  await ensureDir(STORAGE_DIR);

  app.use(express.json({ limit: "50mb" }));

  // Configure Multer for audio uploads
  const upload = multer({ storage: multer.memoryStorage() });

  // Initialize Gemini
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // API Routes
  app.get("/api/files", async (req, res) => {
    try {
      const files = await fs.readdir(STORAGE_DIR);
      const fileDetails = await Promise.all(
        files.map(async (filename) => {
          const stats = await fs.stat(path.join(STORAGE_DIR, filename));
          return {
            filename,
            size: stats.size,
            updatedAt: stats.mtime,
            extension: path.extname(filename),
          };
        })
      );
      res.json(fileDetails);
    } catch (error) {
      res.status(500).json({ error: "Failed to list files" });
    }
  });

  app.get("/api/files/:filename", async (req, res) => {
    try {
      const filePath = path.join(STORAGE_DIR, req.params.filename);
      const content = await fs.readFile(filePath, "utf-8");
      res.json({ content });
    } catch (error) {
      res.status(404).json({ error: "File not found" });
    }
  });

  app.delete("/api/files/:filename", async (req, res) => {
    try {
      const filePath = path.join(STORAGE_DIR, req.params.filename);
      await fs.unlink(filePath);
      res.json({ message: "File deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete file" });
    }
  });

  app.post("/api/chat", upload.single("audio"), async (req: any, res) => {
    const { text, history } = req.body;
    const audioFile = req.file;

    try {
      const saveFileTool = {
        name: "save_file",
        description: "Save or update a file with specific content, filename, and extension.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            content: {
              type: Type.STRING,
              description: "The content to be written into the file.",
            },
            filename: {
              type: Type.STRING,
              description: "The name of the file (without extension).",
            },
            extension: {
              type: Type.STRING,
              description: "The file extension (e.g., .txt, .md, .csv).",
            },
          },
          required: ["content", "filename", "extension"],
        },
      };

      const parts: any[] = [];
      if (text) parts.push({ text });
      if (audioFile) {
        parts.push({
          inlineData: {
            data: audioFile.buffer.toString("base64"),
            mimeType: audioFile.mimetype,
          },
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: "user", parts },
        ],
        config: {
          systemInstruction: `You are a file management automation assistant.
  Your job is to listen to the user's request (text or audio) and determine if they want to save, create, or write data to a file.

  Strict Guidelines:
  1. Extract the content they want to save.
  2. Extract or infer a logical filename and extension.
  3. If intent is clear, call calling the 'save_file' tool.
  4. If details are missing (like content), ask clarifying questions. Do NOT make up content.
  5. Be concise and professional.`,
          tools: [{ functionDeclarations: [saveFileTool] }],
        },
      });

      const functionCalls = response.functionCalls;
      let assistantMessage = response.text || "";
      let actionTaken = null;

      if (functionCalls) {
        for (const call of functionCalls) {
          if (call.name === "save_file") {
            const { content, filename, extension } = call.args as any;
            const fullFilename = `${filename}${extension.startsWith(".") ? "" : "."}${extension}`;
            await fs.writeFile(path.join(STORAGE_DIR, fullFilename), content);
            actionTaken = { type: "save", filename: fullFilename };
            assistantMessage = `I've saved the content to "${fullFilename}".`;
          }
        }
      }

      res.json({ message: assistantMessage, actionTaken });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Vite Middleware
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
