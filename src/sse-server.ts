import express from "express";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const app = express();
const mcpServer = new Server({ name: "sse-test-server", version: "1.0.0" }, { capabilities: { tools: {} } });

// Đăng ký Tool
mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [{
        name: "ping",
        description: "Test kết nối mạng. Trả về pong.",
        inputSchema: { type: "object", properties: {} }
    }]
}));

mcpServer.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "ping") {
        return { content: [{ type: "text", text: "pong (từ SSE network server)!" }] };
    }
    throw new Error("Tool không tồn tại");
});

let transport: SSEServerTransport;

// Cổng 1: Mở luồng SSE cho Client kết nối vào
app.get("/sse", async (req, res) => {
    console.log("🔗 Có một Client đang kết nối qua SSE...");
    transport = new SSEServerTransport("/messages", res);
    await mcpServer.connect(transport);
});

// Cổng 2: Nhận lệnh từ Client gửi lên
app.post("/messages", async (req, res) => {
    if (!transport) return res.status(400).send("Chưa mở SSE");
    await transport.handlePostMessage(req, res);
});

app.listen(3000, () => {
    console.log("🌐 SSE Server đang chạy tại: http://localhost:3000");
    console.log("👉 URL điểm kết nối SSE: http://localhost:3000/sse");
});