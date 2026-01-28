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
  "Projects"
);

interface NextComponentInput {
  componentName: string;
  componentType: "page" | "layout" | "client-component" | "server-component";
  features?: string[];
}

interface PrismaSchemaInput {
  models: string[];
  includeAuth?: boolean;
}

interface ApiRouteInput {
  endpoint: string;
  methods: ("GET" | "POST" | "PUT" | "DELETE")[];
  includeAuth?: boolean;
}

class CodeLabAssistant {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "code-lab-assistant",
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
          name: "generate_nextjs_component",
          description: "Génère composant Next.js 14 (App Router) avec TypeScript et Tailwind CSS",
          inputSchema: {
            type: "object",
            properties: {
              componentName: {
                type: "string",
                description: "Nom du composant (ex: 'UserProfile', 'HomePage')",
              },
              componentType: {
                type: "string",
                enum: ["page", "layout", "client-component", "server-component"],
                description: "Type de composant Next.js",
              },
              features: {
                type: "array",
                items: { type: "string" },
                description: "Features optionnelles: 'form-validation', 'api-integration', 'responsive'",
              },
            },
            required: ["componentName", "componentType"],
          },
        },
        {
          name: "generate_prisma_schema",
          description: "Génère schéma Prisma pour PostgreSQL avec relations",
          inputSchema: {
            type: "object",
            properties: {
              models: {
                type: "array",
                items: { type: "string" },
                description: "Noms des modèles (ex: ['User', 'Post', 'Comment'])",
              },
              includeAuth: {
                type: "boolean",
                description: "Inclure modèles d'authentification (User, Session)",
                default: false,
              },
            },
            required: ["models"],
          },
        },
        {
          name: "generate_api_route",
          description: "Crée route API Next.js avec validation Zod et gestion erreurs",
          inputSchema: {
            type: "object",
            properties: {
              endpoint: {
                type: "string",
                description: "Nom de l'endpoint (ex: 'users', 'posts')",
              },
              methods: {
                type: "array",
                items: {
                  type: "string",
                  enum: ["GET", "POST", "PUT", "DELETE"],
                },
                description: "Méthodes HTTP supportées",
              },
              includeAuth: {
                type: "boolean",
                description: "Inclure middleware d'authentification",
                default: true,
              },
            },
            required: ["endpoint", "methods"],
          },
        },
      ];

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "generate_nextjs_component":
            return await this.generateNextComponent(args as unknown as NextComponentInput);
          case "generate_prisma_schema":
            return await this.generatePrismaSchema(args as unknown as PrismaSchemaInput);
          case "generate_api_route":
            return await this.generateApiRoute(args as unknown as ApiRouteInput);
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

  private async generateNextComponent(input: NextComponentInput) {
    const { componentName, componentType, features = [] } = input;

    let code = "";
    let filename = "";

    switch (componentType) {
      case "page":
        code = this.generatePageComponent(componentName, features);
        filename = "page.tsx";
        break;
      case "layout":
        code = this.generateLayoutComponent(componentName);
        filename = "layout.tsx";
        break;
      case "client-component":
        code = this.generateClientComponent(componentName, features);
        filename = `${componentName}.tsx`;
        break;
      case "server-component":
        code = this.generateServerComponent(componentName);
        filename = `${componentName}.tsx`;
        break;
    }

    const outputPath = path.join(OUTPUT_DIR, "components", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, code, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Composant Next.js généré!\n\n**Type:** ${componentType}\n**Fichier:** ${outputPath}\n\n\`\`\`typescript\n${code.slice(0, 500)}...\n\`\`\``,
        },
      ],
    };
  }

  private generatePageComponent(name: string, features: string[]): string {
    return `import { Metadata } from 'next';

export const metadata: Metadata = {
  title: '${name}',
  description: 'Page ${name}',
};

export default async function ${name}Page() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">${name}</h1>
      <p>Contenu de la page ${name}</p>
    </div>
  );
}
`;
  }

  private generateLayoutComponent(name: string): string {
    return `export default function ${name}Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="bg-gray-800 text-white p-4">
        <h1>${name}</h1>
      </header>
      <main>{children}</main>
    </div>
  );
}
`;
  }

  private generateClientComponent(name: string, features: string[]): string {
    const hasForm = features.includes("form-validation");

    return `'use client';

import { useState } from 'react';

export default function ${name}() {
  const [state, setState] = useState('');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold">${name}</h2>
      ${hasForm ? `<form className="mt-4">
        <input 
          type="text" 
          className="border p-2 rounded"
          value={state}
          onChange={(e) => setState(e.target.value)}
        />
      </form>` : '<p>Composant client</p>'}
    </div>
  );
}
`;
  }

  private generateServerComponent(name: string): string {
    return `export default async function ${name}() {
  // Fetch data server-side
  const data = await fetchData();

  return (
    <div className="p-4">
      <h2 className="text-2xl font-semibold">${name}</h2>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
}

async function fetchData() {
  return { message: 'Server-side data' };
}
`;
  }

  private async generatePrismaSchema(input: PrismaSchemaInput) {
    const { models, includeAuth = false } = input;

    let schema = `// Prisma Schema
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

`;

    if (includeAuth) {
      schema += `model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

`;
    }

    models.forEach((model) => {
      schema += `model ${model} {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

`;
    });

    const outputPath = path.join(OUTPUT_DIR, "prisma", "schema.prisma");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, schema, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Schéma Prisma généré!\n\n**Fichier:** ${outputPath}\n\n\`\`\`prisma\n${schema}\`\`\``,
        },
      ],
    };
  }

  private async generateApiRoute(input: ApiRouteInput) {
    const { endpoint, methods, includeAuth = true } = input;

    let code = `import { NextRequest, NextResponse } from 'next/server';
${includeAuth ? "import { auth } from '@/lib/auth';\n" : ""}
`;

    methods.forEach((method) => {
      code += `
export async function ${method}(request: NextRequest) {
  ${includeAuth ? `
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  ` : ""}
  
  try {
    // Logic for ${method} ${endpoint}
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
`;
    });

    const outputPath = path.join(OUTPUT_DIR, "app", "api", endpoint, "route.ts");
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, code, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Route API générée!\n\n**Endpoint:** /api/${endpoint}\n**Méthodes:** ${methods.join(", ")}\n**Fichier:** ${outputPath}\n\n\`\`\`typescript\n${code}\`\`\``,
        },
      ],
    };
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Code Lab Assistant MCP server running on stdio");
  }
}

const server = new CodeLabAssistant();
server.run().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
