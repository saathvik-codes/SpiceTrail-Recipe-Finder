import { Pool, QueryResult, QueryResultRow } from "pg";
import { connectMysql } from "./mysql";

interface DatabaseClient {
  query<R extends QueryResultRow = any>(text: string, values?: any[]): Promise<QueryResult<R> | { rows: R[]; rowCount: number }>;
  end(): Promise<void>;
}

let database: DatabaseClient | null = null;

const schema = `
  CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS webauthn_credentials (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    public_key BYTEA NOT NULL,
    counter BIGINT NOT NULL DEFAULT 0,
    transports JSONB NOT NULL DEFAULT '[]',
    device_type VARCHAR(32) NOT NULL,
    backed_up BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS webauthn_credentials_user_idx ON webauthn_credentials(user_id);

  CREATE TABLE IF NOT EXISTS auth_challenges (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    challenge TEXT NOT NULL,
    kind VARCHAR(24) NOT NULL CHECK (kind IN ('passkey-register', 'passkey-login')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );

  CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    meal_id VARCHAR(32) NOT NULL,
    meal_name VARCHAR(160) NOT NULL,
    meal_thumb VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, meal_id)
  );
  CREATE INDEX IF NOT EXISTS favorites_user_id_idx ON favorites(user_id);

  CREATE TABLE IF NOT EXISTS meal_plans (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_date DATE NOT NULL,
    slot VARCHAR(16) NOT NULL CHECK (slot IN ('breakfast', 'lunch', 'dinner')),
    meal_id VARCHAR(32) NOT NULL,
    meal_name VARCHAR(160) NOT NULL,
    meal_thumb VARCHAR(500) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, plan_date, slot)
  );
  CREATE INDEX IF NOT EXISTS meal_plans_user_date_idx ON meal_plans(user_id, plan_date);
`;

export async function connectDb(uri?: string): Promise<void> {
  if (database) return;
  if (process.env.NODE_ENV !== "test" && process.env.TIDB_HOST) {
    database = (await connectMysql()) as unknown as DatabaseClient;
    console.log("Connected to TiDB");
    return;
  }
  if (!uri) throw new Error("Set TIDB_HOST (TiDB) or DATABASE_URL (PostgreSQL)");
  if (process.env.NODE_ENV === "test") {
    const { newDb } = await import("pg-mem");
    const memory = newDb();
    const adapter = memory.adapters.createPg();
    database = new adapter.Pool() as unknown as DatabaseClient;
  } else {
    database = new Pool({
      connectionString: uri,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  await database!.query(schema);
  console.log("Connected to PostgreSQL");
}

export function db(): DatabaseClient {
  if (!database) throw new Error("Database is not connected");
  return database;
}

export async function resetDbForTests() {
  if (process.env.NODE_ENV !== "test") throw new Error("Test reset is only available in tests");
  await db().query("DELETE FROM sessions");
  await db().query("DELETE FROM auth_challenges");
  await db().query("DELETE FROM webauthn_credentials");
  await db().query("DELETE FROM favorites");
  await db().query("DELETE FROM meal_plans");
  await db().query("DELETE FROM users");
}

export async function disconnectDb() {
  if (database) await database.end();
  database = null;
}
