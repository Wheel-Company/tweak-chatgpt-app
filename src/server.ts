import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import fs from "node:fs";
import path from "node:path";
import { URL, fileURLToPath } from "node:url";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
  type CallToolRequest,
  type ReadResourceRequest,
  type Resource,
  type ResourceTemplate,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import {
  getRandomQuiz,
  getCategories,
  getDifficulties,
  checkAnswer,
} from "./tools/quiz-data.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");
const ASSETS_DIR = path.resolve(ROOT_DIR, "assets");

// --- Widget HTML loader ---

function readWidgetHtml(widgetName: string): string {
  // vite-plugin-singlefile outputs to assets/src/widgets/{name}.html
  const singleFilePath = path.join(ASSETS_DIR, "src", "widgets", `${widgetName}.html`);
  if (fs.existsSync(singleFilePath)) {
    return fs.readFileSync(singleFilePath, "utf8");
  }
  // Fallback: direct path
  const directPath = path.join(ASSETS_DIR, `${widgetName}.html`);
  if (fs.existsSync(directPath)) {
    return fs.readFileSync(directPath, "utf8");
  }
  throw new Error(`Widget HTML for "${widgetName}" not found in ${ASSETS_DIR}`);
}

// --- Widget definitions ---

interface TweakWidget {
  id: string;
  title: string;
  description: string;
  templateUri: string;
  invoking: string;
  invoked: string;
  htmlFile: string;
}

const widgetDefs: TweakWidget[] = [
  {
    id: "quiz-widget",
    title: "English Quiz",
    description: "Interactive English translation quiz with instant feedback",
    templateUri: "ui://widget/quiz-widget.html",
    invoking: "Loading quiz...",
    invoked: "Quiz ready!",
    htmlFile: "quiz-widget",
  },
  {
    id: "grammar-widget",
    title: "Grammar Check",
    description: "Check and correct English grammar with detailed explanations",
    templateUri: "ui://widget/grammar-widget.html",
    invoking: "Checking grammar...",
    invoked: "Grammar check complete!",
    htmlFile: "grammar-widget",
  },
  {
    id: "stats-widget",
    title: "Learning Stats",
    description: "View your English learning progress and statistics",
    templateUri: "ui://widget/stats-widget.html",
    invoking: "Loading stats...",
    invoked: "Stats ready!",
    htmlFile: "stats-widget",
  },
];

// --- MCP Server factory ---

function createTweakServer(): Server {
  const server = new Server(
    { name: "tweak-english", version: "1.0.0" },
    { capabilities: { resources: {}, tools: {} } }
  );

  // Resources
  const resources: Resource[] = widgetDefs.map((w) => ({
    uri: w.templateUri,
    name: w.title,
    description: w.description,
    mimeType: "text/html+skybridge",
  }));

  const resourceTemplates: ResourceTemplate[] = widgetDefs.map((w) => ({
    uriTemplate: w.templateUri,
    name: w.title,
    description: w.description,
    mimeType: "text/html+skybridge",
  }));

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources,
  }));

  server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => ({
    resourceTemplates,
  }));

  server.setRequestHandler(
    ReadResourceRequestSchema,
    async (request: ReadResourceRequest) => {
      const widget = widgetDefs.find(
        (w) => w.templateUri === request.params.uri
      );
      if (!widget) throw new Error(`Unknown resource: ${request.params.uri}`);
      return {
        contents: [
          {
            uri: widget.templateUri,
            mimeType: "text/html+skybridge",
            text: readWidgetHtml(widget.htmlFile),
          },
        ],
      };
    }
  );

  // Tools
  const tools: Tool[] = [
    {
      name: "start-quiz",
      title: "Start English Quiz",
      description:
        "Start an interactive English translation quiz. User sees a Korean sentence and must translate it to English.",
      inputSchema: {
        type: "object",
        properties: {
          difficulty: {
            type: "string",
            enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
            description: "Quiz difficulty level",
          },
          category: {
            type: "string",
            description:
              "Quiz category (e.g. 일상 영어, 문법, 비즈니스). Optional.",
          },
          count: {
            type: "number",
            description: "Number of questions (default: 5, max: 10)",
          },
        },
        required: ["difficulty"],
        additionalProperties: false,
      },
      _meta: {
        "openai/outputTemplate": "ui://widget/quiz-widget.html",
        "openai/toolInvocation/invoking": "Loading quiz...",
        "openai/toolInvocation/invoked": "Quiz ready!",
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    {
      name: "submit-answer",
      title: "Submit Quiz Answer",
      description: "Submit user's English translation answer for a quiz question",
      inputSchema: {
        type: "object",
        properties: {
          questionId: { type: "number", description: "Question ID" },
          userAnswer: {
            type: "string",
            description: "User's English translation",
          },
          correctAnswer: {
            type: "string",
            description: "The correct English answer",
          },
          questionText: {
            type: "string",
            description: "The original Korean question",
          },
        },
        required: ["questionId", "userAnswer", "correctAnswer", "questionText"],
        additionalProperties: false,
      },
      _meta: {
        "openai/outputTemplate": "ui://widget/quiz-widget.html",
        "openai/toolInvocation/invoking": "Checking answer...",
        "openai/toolInvocation/invoked": "Answer checked!",
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    {
      name: "check-grammar",
      title: "Check English Grammar",
      description:
        "Check and correct English text with detailed grammar explanations",
      inputSchema: {
        type: "object",
        properties: {
          text: {
            type: "string",
            description: "English text to check grammar",
          },
          userLanguage: {
            type: "string",
            description:
              "User's native language for explanations (default: Korean)",
          },
        },
        required: ["text"],
        additionalProperties: false,
      },
      _meta: {
        "openai/outputTemplate": "ui://widget/grammar-widget.html",
        "openai/toolInvocation/invoking": "Checking grammar...",
        "openai/toolInvocation/invoked": "Grammar check complete!",
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    {
      name: "show-stats",
      title: "Show Learning Stats",
      description: "Display the user's English learning statistics and progress",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      _meta: {
        "openai/outputTemplate": "ui://widget/stats-widget.html",
        "openai/toolInvocation/invoking": "Loading stats...",
        "openai/toolInvocation/invoked": "Stats ready!",
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
    {
      name: "get-categories",
      title: "Get Quiz Categories",
      description: "Get available quiz categories and difficulty levels",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        openWorldHint: false,
      },
    },
  ];

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

  server.setRequestHandler(
    CallToolRequestSchema,
    async (request: CallToolRequest) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case "start-quiz": {
          const parsed = z
            .object({
              difficulty: z.string(),
              category: z.string().optional(),
              count: z.number().min(1).max(10).optional(),
            })
            .parse(args);

          const questions = getRandomQuiz(
            parsed.difficulty,
            parsed.category,
            parsed.count ?? 5
          );

          return {
            content: [
              {
                type: "text" as const,
                text: `Starting ${parsed.difficulty} quiz with ${questions.length} questions${parsed.category ? ` in ${parsed.category}` : ""}.`,
              },
            ],
            structuredContent: {
              type: "quiz-start",
              difficulty: parsed.difficulty,
              category: parsed.category ?? "all",
              totalQuestions: questions.length,
              currentIndex: 0,
              currentQuestion: questions[0]
                ? {
                    id: questions[0].id,
                    questionText: questions[0].questionText,
                    category: questions[0].category,
                    difficulty: questions[0].difficulty,
                  }
                : null,
            },
            _meta: {
              questions: questions,
              "openai/toolInvocation/invoking": "Loading quiz...",
              "openai/toolInvocation/invoked": "Quiz ready!",
            },
          };
        }

        case "submit-answer": {
          const parsed = z
            .object({
              questionId: z.number(),
              userAnswer: z.string(),
              correctAnswer: z.string(),
              questionText: z.string(),
            })
            .parse(args);

          const isCorrect = checkAnswer(
            parsed.userAnswer,
            parsed.correctAnswer
          );

          return {
            content: [
              {
                type: "text" as const,
                text: isCorrect
                  ? `Correct! "${parsed.userAnswer}" is right.`
                  : `Incorrect. The correct answer is "${parsed.correctAnswer}".`,
              },
            ],
            structuredContent: {
              type: "answer-result",
              questionId: parsed.questionId,
              questionText: parsed.questionText,
              userAnswer: parsed.userAnswer,
              correctAnswer: parsed.correctAnswer,
              isCorrect,
            },
          };
        }

        case "check-grammar": {
          const parsed = z
            .object({
              text: z.string(),
              userLanguage: z.string().optional(),
            })
            .parse(args);

          // For MVP, return the text for the model to analyze
          // Later: call Tweak backend API for grammar correction
          return {
            content: [
              {
                type: "text" as const,
                text: `Please analyze and correct the following English text, providing detailed grammar explanations in ${parsed.userLanguage ?? "Korean"}: "${parsed.text}"`,
              },
            ],
            structuredContent: {
              type: "grammar-check",
              originalText: parsed.text,
              userLanguage: parsed.userLanguage ?? "Korean",
            },
          };
        }

        case "show-stats": {
          // For MVP, return mock stats
          // Later: fetch from Tweak backend API with user auth
          return {
            content: [
              {
                type: "text" as const,
                text: "Showing learning statistics.",
              },
            ],
            structuredContent: {
              type: "stats",
              totalSessions: 0,
              totalCorrect: 0,
              totalIncorrect: 0,
              accuracyRate: 0,
              message:
                "Tweak 앱에 로그인하면 전체 학습 기록을 확인할 수 있어요!",
            },
          };
        }

        case "get-categories": {
          return {
            content: [
              {
                type: "text" as const,
                text: `Available categories: ${getCategories().join(", ")}. Difficulty levels: ${getDifficulties().join(", ")}.`,
              },
            ],
            structuredContent: {
              type: "categories",
              categories: getCategories(),
              difficulties: getDifficulties(),
            },
          };
        }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    }
  );

  return server;
}

// --- HTTP Server with SSE transport ---

type SessionRecord = { server: Server; transport: SSEServerTransport };
const sessions = new Map<string, SessionRecord>();
const ssePath = "/mcp";
const postPath = "/mcp/messages";

async function handleSseRequest(res: ServerResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const server = createTweakServer();
  const transport = new SSEServerTransport(postPath, res);
  const sessionId = transport.sessionId;
  sessions.set(sessionId, { server, transport });
  transport.onclose = async () => {
    sessions.delete(sessionId);
    await server.close();
  };
  transport.onerror = (error) =>
    console.error("SSE transport error", error);
  try {
    await server.connect(transport);
  } catch (error) {
    sessions.delete(sessionId);
    console.error("Failed to start SSE", error);
    if (!res.headersSent)
      res.writeHead(500).end("Failed to establish SSE connection");
  }
}

async function handlePostMessage(
  req: IncomingMessage,
  res: ServerResponse,
  url: URL
) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "content-type");
  const sessionId = url.searchParams.get("sessionId");
  if (!sessionId) {
    res.writeHead(400).end("Missing sessionId");
    return;
  }
  const session = sessions.get(sessionId);
  if (!session) {
    res.writeHead(404).end("Unknown session");
    return;
  }
  try {
    await session.transport.handlePostMessage(req, res);
  } catch (error) {
    console.error("Failed to process message", error);
    if (!res.headersSent)
      res.writeHead(500).end("Failed to process message");
  }
}

const port = Number(process.env.PORT ?? 8787);

const httpServer = createServer(async (req, res) => {
  if (!req.url) {
    res.writeHead(400).end("Missing URL");
    return;
  }
  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);

  // CORS preflight
  if (
    req.method === "OPTIONS" &&
    (url.pathname === ssePath || url.pathname === postPath)
  ) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type",
    });
    res.end();
    return;
  }

  // Health check
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Tweak English MCP Server is running");
    return;
  }

  // SSE connection
  if (req.method === "GET" && url.pathname === ssePath) {
    await handleSseRequest(res);
    return;
  }

  // Post messages
  if (req.method === "POST" && url.pathname === postPath) {
    await handlePostMessage(req, res, url);
    return;
  }

  res.writeHead(404).end("Not Found");
});

httpServer.listen(port, () => {
  console.log(`Tweak English MCP server listening on http://localhost:${port}/mcp`);
});
