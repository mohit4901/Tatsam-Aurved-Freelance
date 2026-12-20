import { createApp } from "./app.js";
import { connectDB, disconnectDB } from "./config/db.js";
import { ENV } from "./config/env.js";

const app = createApp();
let server;

async function start() {
  await connectDB();
  server = app.listen(ENV.PORT, () => {
    console.log(`[Tatsam Ayurved Server] Listening on http://localhost:${ENV.PORT}`);
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 16_000;
  server.keepAliveTimeout = 5_000;
}

async function shutdown(signal) {
  console.log(`[Tatsam Ayurved Server] ${signal} received, shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8_000).unref();
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start();
