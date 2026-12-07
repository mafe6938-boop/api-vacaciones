// db.js
// Conexión a PostgreSQL (Neon) usando el paquete "pg"

const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    // Neon requiere SSL; esto evita problemas con certificados autofirmados
    rejectUnauthorized: false,
  },
});

module.exports = pool;
