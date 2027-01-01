// Local-only HTTP adapter for the production Staff Vercel handler.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import handler from "../api/staff/index.js";

if (!process.env.STAFF_SERVICE_ACCOUNT_JSON && process.env.STAFF_SERVICE_ACCOUNT_FILE) {
  try {
    process.env.STAFF_SERVICE_ACCOUNT_JSON = readFileSync(process.env.STAFF_SERVICE_ACCOUNT_FILE, "utf8");
  } catch {
    console.error("Could not read STAFF_SERVICE_ACCOUNT_FILE.");
    process.exit(1);
  }
}

// Local links open the Vite dashboard. Override for a different frontend port.
process.env.STAFF_SETUP_URL ||= "http://localhost:5173/";

const port = Number(process.env.STAFF_DEV_PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("Invalid STAFF_DEV_PORT.");
  process.exit(1);
}

const server = createServer(async (req, res) => {
  const path = new URL(req.url || "/", "http://127.0.0.1").pathname;
  if (path !== "/api/staff" && path !== "/api/staff/") {
    res.writeHead(404).end();
    return;
  }
  res.status = code => { res.statusCode = code; return res; };
  res.json = body => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(body));
    return res;
  };
  try {
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > 32768) {
        res.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    req.body = Buffer.concat(chunks);
    await handler(req, res);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Staff API listening on http://127.0.0.1:${port}`);
  if (!process.env.STAFF_SERVICE_ACCOUNT_JSON) {
    console.log("Set STAFF_SERVICE_ACCOUNT_FILE in vercel/.env.local for authenticated requests.");
  }
});
