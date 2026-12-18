import mysql from "mysql2/promise";

let pool: mysql.Pool | null = null;

export function isMysqlConfigured(): boolean {
  return Boolean(process.env.MYSQL_HOST || process.env.MYSQL_DATABASE);
}

export function getMysqlPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || "127.0.0.1",
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || "root",
      password: process.env.MYSQL_PASSWORD || "",
      database: process.env.MYSQL_DATABASE || "wedding_elegance",
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
  return pool;
}
