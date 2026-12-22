import { env } from "./config/env";
import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/prisma";

async function main() {
  // A failed connection does not stop the process: /api/health reports it and
  // the server can be restarted once the database is reachable.
  try {
    await connectDatabase();
    console.log("[db] connected");
  } catch (error) {
    console.error("[db] connection failed:", error instanceof Error ? error.message : error);
  }

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`[api] listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n[api] ${signal} received, shutting down.`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

void main();
