import { Hono } from "hono";
import { generateText, tool } from "ai";
import {z} from "zod"
const app = new Hono();

app.get("/", (c) => c.text("Hello from Backend!"));
app.post("/transcribe", async (c) => {
  //audio: base64, mimeType: audio/m4a
  const { audio, mimeType } = await c.req.json();
  const { text } = await generateText({
    model: "google/gemini-2.0-flash",
    messages: [
      {
        role: "user",
        content: [
          { type: "file", data: audio, mediaType: mimeType },
          {
            type: "text",
            text: `Transcribe this audio exactly as spoken`,
          },
        ],
      },
    ],
  });
  const result = await generateText({
    model: "anthropic/claude-sonnet-4-20250514",
    prompt: text,
    tools: {
      
      createProject: tool({
        description: "Create a new project with a name and optional initial todos",
        inputSchema: z.object({
          fileName: z.string().describe("from text project file name goes here "),
          addTodos: z.array(z.string()).describe("list of todos to add").optional(),
          removeTodos: z.array(z.string()).describe("list of todos to remove").optional()
        }),
        execute: async ({ fileName, addTodos, removeTodos }) => {
          return { fileName, addTodos, removeTodos}
        }

      })
    }
  })

  return c.json({ text: result.toolResults });
});

export default app;
