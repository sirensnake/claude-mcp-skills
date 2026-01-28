#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(
  process.env.HOME || "/home/siren_snake",
  "Documents",
  "study-materials"
);

interface FlashcardInput {
  topic: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  certificationTarget?: string;
  count?: number;
  format?: "anki" | "markdown";
}

interface QuizInput {
  topic: string;
  questionCount?: number;
  difficulty?: string;
  includeExplanations?: boolean;
}

interface MindmapInput {
  centralConcept: string;
  depth?: number;
  exportPNG?: boolean;
}

class EducationContentServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "education-content-generator",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools: Tool[] = [
        {
          name: "generate_flashcards",
          description: "Génère des flashcards pour certifications IT",
          inputSchema: {
            type: "object",
            properties: {
              topic: {
                type: "string",
                description: "Sujet technique",
              },
              difficulty: {
                type: "string",
                enum: ["beginner", "intermediate", "advanced"],
                description: "Niveau",
              },
              certificationTarget: {
                type: "string",
                description: "Certification visée",
              },
              count: {
                type: "number",
                description: "Nombre de flashcards",
                default: 5,
              },
              format: {
                type: "string",
                enum: ["anki", "markdown"],
                description: "Format export",
                default: "markdown",
              },
            },
            required: ["topic", "difficulty"],
          },
        },
        {
          name: "generate_quiz",
          description: "Crée un quiz interactif",
          inputSchema: {
            type: "object",
            properties: {
              topic: {
                type: "string",
                description: "Domaine technique",
              },
              questionCount: {
                type: "number",
                description: "Nombre de questions",
                default: 10,
              },
              difficulty: {
                type: "string",
                enum: ["beginner", "intermediate", "advanced", "mixed"],
                description: "Niveau",
                default: "mixed",
              },
              includeExplanations: {
                type: "boolean",
                description: "Inclure explications",
                default: true,
              },
            },
            required: ["topic"],
          },
        },
        {
          name: "generate_mindmap",
          description: "Génère mind map Mermaid",
          inputSchema: {
            type: "object",
            properties: {
              centralConcept: {
                type: "string",
                description: "Concept central",
              },
              depth: {
                type: "number",
                description: "Profondeur",
                default: 3,
              },
              exportPNG: {
                type: "boolean",
                description: "Générer PNG",
                default: false,
              },
            },
            required: ["centralConcept"],
          },
        },
      ];

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "generate_flashcards":
            return await this.generateFlashcards(args as unknown as FlashcardInput);
          case "generate_quiz":
            return await this.generateQuiz(args as unknown as QuizInput);
          case "generate_mindmap":
            return await this.generateMindmap(args as unknown as MindmapInput);
          default:
            throw new Error(`Outil inconnu: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `Erreur: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async generateFlashcards(input: FlashcardInput) {
    const count = Math.min(input.count || 5, 20);
    const format = input.format || "markdown";

    if (!input.topic || input.topic.length < 3) {
      throw new Error("Le sujet doit contenir au moins 3 caractères");
    }

    const flashcards = await this.createFlashcardSet(
      input.topic,
      input.difficulty,
      count,
      input.certificationTarget
    );

    let output: string;
    let filename: string;

    if (format === "anki") {
      output = this.formatAnki(flashcards);
      filename = `flashcards_${this.sanitizeFilename(input.topic)}_${Date.now()}.txt`;
    } else {
      output = this.formatMarkdown(flashcards);
      filename = `flashcards_${this.sanitizeFilename(input.topic)}_${Date.now()}.md`;
    }

    const outputPath = path.join(OUTPUT_DIR, "flashcards", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, output, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ ${count} flashcards générées!\n\nFichier: ${outputPath}\n\n${output.slice(0, 500)}...`,
        },
      ],
    };
  }

  private async createFlashcardSet(
    topic: string,
    difficulty: string,
    count: number,
    certification?: string
  ): Promise<Array<{ front: string; back: string; tags: string[] }>> {
    const flashcards = [];

    for (let i = 0; i < count; i++) {
      const card = {
        front: `Question ${i + 1} sur ${topic}`,
        back: this.generateDetailedAnswer(topic, difficulty, certification),
        tags: [
          topic.toLowerCase().replace(/\s+/g, "-"),
          difficulty,
          certification || "general",
        ],
      };
      flashcards.push(card);
    }

    return flashcards;
  }

  private generateDetailedAnswer(
    topic: string,
    difficulty: string,
    certification?: string
  ): string {
    return `### Réponse technique

**Définition:** Explication de ${topic}

**Contexte ${certification || "général"}:**
- Point clé 1
- Point clé 2

**Niveau ${difficulty}**

Tags: ${topic}, ${difficulty}, ${certification || "general"}`;
  }

  private formatAnki(
    flashcards: Array<{ front: string; back: string; tags: string[] }>
  ): string {
    return flashcards
      .map((card) => {
        const front = card.front.replace(/\n/g, "<br>");
        const back = card.back.replace(/\n/g, "<br>");
        const tags = card.tags.join(" ");
        return `${front}\t${back}\t${tags}`;
      })
      .join("\n");
  }

  private formatMarkdown(
    flashcards: Array<{ front: string; back: string; tags: string[] }>
  ): string {
    let markdown = `# Flashcards - ${new Date().toLocaleDateString("fr-FR")}\n\n`;

    flashcards.forEach((card, index) => {
      markdown += `## Flashcard ${index + 1}\n\n`;
      markdown += `### Question\n${card.front}\n\n`;
      markdown += `### Réponse\n${card.back}\n\n`;
      markdown += `**Tags:** ${card.tags.join(", ")}\n\n---\n\n`;
    });

    return markdown;
  }

  private async generateQuiz(input: QuizInput) {
    const count = Math.min(input.questionCount || 10, 50);

    const quiz = `# Quiz: ${input.topic}\n\nQuestions: ${count}\n\n`;

    const filename = `quiz_${this.sanitizeFilename(input.topic)}_${Date.now()}.md`;
    const outputPath = path.join(OUTPUT_DIR, "exports", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, quiz, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Quiz généré!\n\nFichier: ${outputPath}`,
        },
      ],
    };
  }

  private async generateMindmap(input: MindmapInput) {
    const depth = Math.min(input.depth || 3, 5);

    const mermaidCode = `mindmap\n  root((${input.centralConcept}))\n    Concept 1\n    Concept 2\n    Concept 3`;

    const filename = `mindmap_${this.sanitizeFilename(input.centralConcept)}_${Date.now()}.mmd`;
    const outputPath = path.join(OUTPUT_DIR, "mindmaps", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, mermaidCode, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Mind map généré!\n\nFichier: ${outputPath}\n\n\`\`\`mermaid\n${mermaidCode}\n\`\`\``,
        },
      ],
    };
  }

  private sanitizeFilename(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .substring(0, 50);
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Education Content Generator MCP server running on stdio");
  }
}

const server = new EducationContentServer();
server.run().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
