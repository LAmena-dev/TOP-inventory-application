import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { Pool } from "pg";

config({
  path: fileURLToPath(new URL("../.env", import.meta.url)),
  quiet: true,
});

// const pool = new Pool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   database: process.env.DB_NAME,
//   password: process.env.DB_PASSWORD,
//   port: process.env.DB_PORT,
// });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default pool;
