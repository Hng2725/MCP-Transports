import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema, CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// Khởi tạo Server
const server = new Server({ name: "stdio-test-server", version: "1.0.0" }, { capabilities: { tools: {} } });

// Đăng ký 1 Tool đơn giản
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [{
        name: "ping",
        description: "Một công cụ đơn giản để test kết nối. Nó sẽ trả về chữ 'pong'.",
        inputSchema: { type: "object", properties: {} }
    }]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "ping") {
        return { content: [{ type: "text", text: "pong (từ stdio server)!" }] };
    }
    throw new Error("Tool không tồn tại");
});

// Khởi chạy qua luồng Standard I/O
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("🟢 Stdio Server đã sẵn sàng! (Lưu ý: Log này in ra stderr)");
}

main().catch(console.error);