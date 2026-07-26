import "dotenv/config";
import { createApp } from "./app";
import { connectDb } from "./config/db";

const PORT = Number(process.env.PORT ?? 4000);
const MONGODB_URI = process.env.MONGODB_URI;

async function main() {
  if (!MONGODB_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("MONGODB_URI and a JWT_SECRET of at least 32 characters are required");
  }
  await connectDb(MONGODB_URI);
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
