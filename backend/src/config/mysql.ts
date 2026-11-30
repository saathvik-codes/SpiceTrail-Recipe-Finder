import mysql from "mysql2/promise";

// TiDB / MySQL adapter that accepts the PostgreSQL-flavoured SQL the controllers already use
// ($1 placeholders, RETURNING, ON CONFLICT ... DO UPDATE, INTERVAL '7 days', AS "alias") and returns { rows, rowCount }.
export interface QueryResultLike<R = any> { rows: R[]; rowCount: number }

const schema = [
  `CREATE TABLE IF NOT EXISTS users (id CHAR(36) PRIMARY KEY, name VARCHAR(80) NOT NULL, email VARCHAR(190) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS sessions (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, expires_at DATETIME NOT NULL, revoked_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX sessions_user_id_idx (user_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS webauthn_credentials (id VARCHAR(255) PRIMARY KEY, user_id CHAR(36) NOT NULL, public_key BLOB NOT NULL, counter BIGINT NOT NULL DEFAULT 0,
    transports JSON NULL, device_type VARCHAR(32) NOT NULL, backed_up BOOLEAN NOT NULL DEFAULT FALSE, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX webauthn_credentials_user_idx (user_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS auth_challenges (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NULL, challenge TEXT NOT NULL, kind VARCHAR(24) NOT NULL,
    expires_at DATETIME NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS favorites (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, meal_id VARCHAR(32) NOT NULL, meal_name VARCHAR(160) NOT NULL,
    meal_thumb VARCHAR(500) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY favorites_user_meal (user_id, meal_id),
    INDEX favorites_user_id_idx (user_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS meal_plans (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, plan_date DATE NOT NULL, slot VARCHAR(16) NOT NULL, meal_id VARCHAR(32) NOT NULL,
    meal_name VARCHAR(160) NOT NULL, meal_thumb VARCHAR(500) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY meal_plans_slot (user_id, plan_date, slot), INDEX meal_plans_user_date_idx (user_id, plan_date),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE)`,
];

const UNITS: Record<string, string> = { day: "DAY", days: "DAY", minute: "MINUTE", minutes: "MINUTE", hour: "HOUR", hours: "HOUR" };

// the unique key a RETURNING row is read back by, per table (MySQL has no RETURNING)
const READBACK: Record<string, { where: string; pick: (v: any[]) => any[] }> = {
  meal_plans: { where: "user_id = ? AND plan_date = ? AND slot = ?", pick: (v) => [v[1], v[2], v[3]] },
};

export function translate(sql: string, values: any[] = []): { text: string; values: any[]; returning?: string } {
  let text = sql.trim();
  let returning: string | undefined;
  const ret = text.match(/\s+RETURNING\s+([\s\S]+)$/i);
  if (ret) { returning = ret[1].trim(); text = text.slice(0, ret.index); }
  text = text.replace(/ON CONFLICT\s*\([^)]*\)\s*DO UPDATE SET/i, "ON DUPLICATE KEY UPDATE").replace(/EXCLUDED\.(\w+)/gi, "VALUES($1)");
  text = text.replace(/INTERVAL\s+'(\d+)\s+(\w+)'/gi, (_m, n, unit) => `INTERVAL ${n} ${UNITS[String(unit).toLowerCase()] ?? "DAY"}`);
  text = text.replace(/\bAS\s+"(\w+)"/gi, "AS `$1`");
  const ordered: any[] = [];
  text = text.replace(/\$(\d+)/g, (_m, n) => { ordered.push(values[Number(n) - 1]); return "?"; });
  return { text, values: ordered, returning: returning?.replace(/\bAS\s+"(\w+)"/gi, "AS `$1`") };
}

export async function connectMysql(): Promise<{ query: (text: string, values?: any[]) => Promise<QueryResultLike>; end: () => Promise<void> }> {
  const pool = mysql.createPool({
    host: process.env.TIDB_HOST, port: Number(process.env.TIDB_PORT ?? 4000), user: process.env.TIDB_USER, password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE ?? "spicetrail", ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    connectionLimit: 6, enableKeepAlive: true, dateStrings: true,
  });
  pool.on("connection", (c) => { c.query("SET SESSION sql_mode = ''"); c.query("SET SESSION time_zone = '+00:00'"); });
  for (const statement of schema) await pool.query(statement);

  return {
    async query(sql, values = []) {
      const t = translate(sql, values);
      const [res]: any = await pool.query(t.text, t.values);
      if (Array.isArray(res)) return { rows: res, rowCount: res.length };
      let rows: any[] = [];
      if (t.returning) {
        const table = (sql.match(/(?:INSERT INTO|UPDATE|DELETE FROM)\s+(\w+)/i) ?? [])[1];
        const key = READBACK[table] ?? { where: "id = ?", pick: (v: any[]) => [v[0]] };
        const [back]: any = await pool.query(`SELECT ${t.returning} FROM ${table} WHERE ${key.where}`, key.pick(values));
        rows = back;
      }
      return { rows, rowCount: res.affectedRows ?? rows.length };
    },
    end: () => pool.end(),
  };
}
