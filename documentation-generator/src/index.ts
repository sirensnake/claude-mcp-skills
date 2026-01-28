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
  "Projects",
  "docs"
);

interface ReadmeInput {
  projectName: string;
  projectType: "library" | "application" | "api" | "cli-tool";
  features?: string[];
  techStack?: string[];
}

interface ApiDocsInput {
  apiName: string;
  endpoints: Array<{
    path: string;
    method: string;
    description: string;
  }>;
}

interface ChangelogInput {
  version: string;
  changes: {
    added?: string[];
    changed?: string[];
    fixed?: string[];
    removed?: string[];
  };
}

class DocumentationGenerator {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "documentation-generator",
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
          name: "generate_readme",
          description: "Génère README.md professionnel avec badges et structure complète",
          inputSchema: {
            type: "object",
            properties: {
              projectName: {
                type: "string",
                description: "Nom du projet",
              },
              projectType: {
                type: "string",
                enum: ["library", "application", "api", "cli-tool"],
                description: "Type de projet",
              },
              features: {
                type: "array",
                items: { type: "string" },
                description: "Liste des fonctionnalités principales",
              },
              techStack: {
                type: "array",
                items: { type: "string" },
                description: "Technologies utilisées",
              },
            },
            required: ["projectName", "projectType"],
          },
        },
        {
          name: "generate_api_docs",
          description: "Crée documentation API style OpenAPI/Swagger",
          inputSchema: {
            type: "object",
            properties: {
              apiName: {
                type: "string",
                description: "Nom de l'API",
              },
              endpoints: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    path: { type: "string" },
                    method: { type: "string" },
                    description: { type: "string" },
                  },
                },
                description: "Liste des endpoints",
              },
            },
            required: ["apiName", "endpoints"],
          },
        },
        {
          name: "generate_changelog",
          description: "Génère CHANGELOG.md format Keep a Changelog",
          inputSchema: {
            type: "object",
            properties: {
              version: {
                type: "string",
                description: "Numéro de version (ex: 1.2.0)",
              },
              changes: {
                type: "object",
                properties: {
                  added: { type: "array", items: { type: "string" } },
                  changed: { type: "array", items: { type: "string" } },
                  fixed: { type: "array", items: { type: "string" } },
                  removed: { type: "array", items: { type: "string" } },
                },
                description: "Changements par catégorie",
              },
            },
            required: ["version", "changes"],
          },
        },
      ];

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "generate_readme":
            return await this.generateReadme(args as unknown as ReadmeInput);
          case "generate_api_docs":
            return await this.generateApiDocs(args as unknown as ApiDocsInput);
          case "generate_changelog":
            return await this.generateChangelog(args as unknown as ChangelogInput);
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

  private async generateReadme(input: ReadmeInput) {
    const { projectName, projectType, features = [], techStack = [] } = input;

    const readme = `# ${projectName}

> ${this.getProjectTypeDescription(projectType)}

## 📋 Vue d'ensemble

[Description du projet]

## ✨ Fonctionnalités

${features.length > 0 ? features.map((f) => `- ${f}`).join("\n") : "- [Fonctionnalité 1]\n- [Fonctionnalité 2]"}

## 🚀 Technologies

${techStack.length > 0 ? techStack.map((t) => `- ${t}`).join("\n") : "- [Tech 1]\n- [Tech 2]"}

## 📦 Installation

\`\`\`bash
npm install ${projectName}
\`\`\`

## 🔧 Usage

\`\`\`javascript
// Exemple d'utilisation
\`\`\`

## 📚 Documentation

[Lien vers documentation complète]

## 🤝 Contribution

Les contributions sont les bienvenues !

## 📝 Licence

MIT © [Votre nom]
`;

    const outputPath = path.join(OUTPUT_DIR, "README.md");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, readme, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ README.md généré!\n\n**Fichier:** ${outputPath}\n\n${readme}`,
        },
      ],
    };
  }

  private async generateApiDocs(input: ApiDocsInput) {
    const { apiName, endpoints } = input;

    let docs = `# ${apiName} - Documentation API

## Endpoints

`;

    endpoints.forEach((endpoint) => {
      docs += `### ${endpoint.method} ${endpoint.path}

${endpoint.description}

**Requête:**
\`\`\`http
${endpoint.method} ${endpoint.path}
\`\`\`

**Réponse:**
\`\`\`json
{
  "status": "success"
}
\`\`\`

---

`;
    });

    const outputPath = path.join(OUTPUT_DIR, "API.md");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, docs, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Documentation API générée!\n\n**Fichier:** ${outputPath}\n\n${docs.slice(0, 500)}...`,
        },
      ],
    };
  }

  private async generateChangelog(input: ChangelogInput) {
    const { version, changes } = input;
    const date = new Date().toISOString().split("T")[0];

    let changelog = `# Changelog

## [${version}] - ${date}

`;

    if (changes.added && changes.added.length > 0) {
      changelog += `### Added\n${changes.added.map((c) => `- ${c}`).join("\n")}\n\n`;
    }

    if (changes.changed && changes.changed.length > 0) {
      changelog += `### Changed\n${changes.changed.map((c) => `- ${c}`).join("\n")}\n\n`;
    }

    if (changes.fixed && changes.fixed.length > 0) {
      changelog += `### Fixed\n${changes.fixed.map((c) => `- ${c}`).join("\n")}\n\n`;
    }

    if (changes.removed && changes.removed.length > 0) {
      changelog += `### Removed\n${changes.removed.map((c) => `- ${c}`).join("\n")}\n\n`;
    }

    const outputPath = path.join(OUTPUT_DIR, "CHANGELOG.md");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, changelog, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ CHANGELOG.md généré!\n\n**Fichier:** ${outputPath}\n\n${changelog}`,
        },
      ],
    };
  }

  private getProjectTypeDescription(type: string): string {
    const descriptions = {
      library: "Bibliothèque réutilisable",
      application: "Application complète",
      api: "API REST/GraphQL",
      "cli-tool": "Outil en ligne de commande",
    };
    return descriptions[type as keyof typeof descriptions] || "Projet";
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Documentation Generator MCP server running on stdio");
  }
}

const server = new DocumentationGenerator();
server.run().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
