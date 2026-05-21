// =============================================================
// CONEXÃO COM O BANCO DE DADOS (MySQL)
// =============================================================
// Suporta dois modos:
//  1. Variáveis "padrão" (DB_HOST, DB_USER, etc.) — uso local
//  2. Variáveis do Railway (MYSQLHOST, MYSQLUSER, etc.) — produção
// =============================================================

const mysql = require('mysql2/promise');
require('dotenv').config();

const config = {
  host:     process.env.MYSQLHOST     || process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
  user:     process.env.MYSQLUSER     || process.env.DB_USER     || 'root',
  password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '',
  database: process.env.MYSQLDATABASE || process.env.DB_NAME     || 'visil_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Necessário porque o frontend envia imagens em base64 (LONGTEXT)
  // e o pacote pode ficar grande
  charset: 'utf8mb4'
};

const pool = mysql.createPool(config);

// Testa a conexão na inicialização
async function testarConexao() {
  try {
    const conn = await pool.getConnection();
    console.log(`✅ Conectado ao MySQL em ${config.host}:${config.port} (banco: ${config.database})`);
    conn.release();
  } catch (err) {
    console.error('❌ Erro ao conectar no MySQL:', err.message);
    console.error('   Confira as variáveis de ambiente DB_HOST, DB_USER, DB_PASSWORD, DB_NAME');
  }
}

module.exports = { pool, testarConexao, config };
