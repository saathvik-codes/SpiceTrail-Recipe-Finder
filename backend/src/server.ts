import "dotenv/config";
import { createApp } from "./app";
import { connectDb } from "./config/db";

const PORT = Number(process.env.PORT ?? 4000);
const DATABASE_URL = process.env.DATABASE_URL;

async function main() {
  if ((!DATABASE_URL && !process.env.TIDB_HOST) || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("A database (TIDB_HOST or DATABASE_URL) and a JWT_SECRET of at least 32 characters are required");
  }
  await connectDb(DATABASE_URL);
  const app = createApp();
  const server = app.listen(PORT, () => console.log(`SpiceTrail API listening on port ${PORT}`));

  const shutdown = (signal: string) => {
    console.log(`${signal} received; closing HTTP server`);
    server.close(() => process.exit(0));
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
