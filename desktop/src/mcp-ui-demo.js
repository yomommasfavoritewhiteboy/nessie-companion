#!/usr/bin/env node
// Print the built-in MCP-UI demo reply (created with @mcp-ui/server createUIResource).
// Usage: node src/mcp-ui-demo.js   |   in Nessie chat type: mcp-ui demo
process.stdout.write(require('./mcp-ui').demoReply().text + '\n');
