import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { database } from "./db.js";
import { addDraft, listDrafts } from "./drafts.js";
import { HttpError, setting } from "./http.js";
import { listPosts, readPost } from "./posts.js";

/* The MCP server at /api/mcp, for Claude. Its key (MCP_TOKEN) can read posts and save drafts and nothing
   else: publishing, changing and deleting need the Google sign-in in the studio. */
const digest = async (text) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].join();

async function requireKey(request, env) {
  const key = setting(env, "MCP_TOKEN");
  if (key.length < 32) throw new HttpError(503, "MCP isn't set up: MCP_TOKEN is needed, 32 characters or longer.");
  const given = request.headers.get("Authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  // hashed first, so the time the comparison takes gives nothing away
  if ((await digest(given)) !== (await digest(key))) throw new HttpError(401, "Wrong or missing key.");
}

// Runs a tool; what goes wrong is told to Claude, without the details of anything unexpected.
const tool = (run) => async (args) => {
  try {
    return { content: [{ type: "text", text: JSON.stringify(await run(args)) }] };
  } catch (err) {
    if (!(err instanceof HttpError)) console.error(err);
    return { isError: true, content: [{ type: "text", text: err instanceof HttpError ? err.message : "Something went wrong on the server." }] };
  }
};

function server(env) {
  const query = database(env);
  const mcp = new McpServer({ name: "pradnyesh-portfolio", version: "1.0.0" });
  const reading = { readOnlyHint: true, openWorldHint: false };
  const writing = { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false };
  const saved = "Saved as a draft. It is not public: Pradnyesh can review and post it at https://pradnyesh.dev/studio";

  mcp.registerTool("list_posts", {
    description: "List the public posts on pradnyesh.dev, newest first, 12 at a time. Blogs come without their text; get_post has it.",
    inputSchema: {
      kinds: z.array(z.enum(["note", "blog", "photo", "carousel", "reel", "video"])).optional().describe("Only these kinds of post"),
      before: z.string().optional().describe("The `next` value of the previous page, for older posts"),
    },
    annotations: reading,
  }, tool(({ kinds = [], before }) => listPosts(env, query, { kind: kinds.join(","), before })));

  mcp.registerTool("get_post", {
    description: "Read one public post in full, by its id.",
    inputSchema: { id: z.string() },
    annotations: reading,
  }, tool(({ id }) => readPost(env, query, id)));

  mcp.registerTool("list_drafts", {
    description: "List the drafts waiting for Pradnyesh's review. They are not public.",
    inputSchema: {},
    annotations: reading,
  }, tool(() => listDrafts(query)));

  mcp.registerTool("create_blog_draft", {
    description: "Save a blog as a draft for Pradnyesh to review. This does not publish it, and there is no tool that does.",
    inputSchema: {
      title: z.string().min(1).max(140),
      body: z.string().min(1).max(100_000).describe("The blog in Markdown, without its title"),
      intro: z.string().max(2200).optional().describe("A sentence or two shown under the title in the list"),
    },
    annotations: writing,
  }, tool(async ({ title, body, intro }) => ({ ...(await addDraft(query, { kind: "blog", title, body, caption: intro })), message: saved })));

  mcp.registerTool("create_note_draft", {
    description: "Save a short \"what I'm working on\" note as a draft for Pradnyesh to review. This does not publish it, and there is no tool that does.",
    inputSchema: { text: z.string().min(1).max(2200) },
    annotations: writing,
  }, tool(async ({ text }) => ({ ...(await addDraft(query, { kind: "note", caption: text })), message: saved })));

  return mcp;
}

export async function mcp(request, env) {
  await requireKey(request, env);
  if (request.method !== "POST") throw new HttpError(405, "Only POST is used here."); // no sessions, so nothing to listen to or end
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server(env).connect(transport);
  const response = await transport.handleRequest(request);
  return new Response(response.body, response); // so that its headers can be added to
}
