# MCP-UI in Nessie

Packages: @mcp-ui/server 6.1.0 (createUIResource), @mcp-ui/client 5.17.3 (last release shipping the
official <ui-resource-renderer> web component; v6/v7 are React-only AppRenderer). The web component is
bundled for Electron into src/renderer/vendor/mcp-ui-resource-renderer.js.

Files: src/mcp-ui.js (main), src/renderer/mcp-ui-host.js (renderer), src/mcp-ui-demo.js (CLI demo).

Try it: type "mcp-ui demo" in Nessie's chat. Cards also render from replies containing
[[MCP_UI]]{"type":"resource","resource":{"uri":"ui://...","mimeType":"text/html","text":"<html>"}}[[/MCP_UI]]
and from tool results that contain a ui:// resource.

Card actions (postMessage): prompt -> sends a chat message; notify -> toast; link -> opens http/https in
the browser; tool -> runs the named Nessie tool (same approval gates); intent -> show_time toast, else sent as a prompt.
