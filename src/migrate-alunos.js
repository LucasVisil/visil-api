// =============================================================
// MIGRATE-ALUNOS — Cria a tabela "alunos" sem tocar nas demais
// =============================================================
// Ao contrário do init-db.js (que roda o schema.sql inteiro,
// incompatível com um banco já em produção), este script só
// executa um CREATE TABLE IF NOT EXISTS — seguro para rodar
// contra o banco do Railway já em uso, sem apagar nada.
//
// Uso:
//   node src/migrate-alunos.js
// =============================================================

const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const host     = process.env.MYSQLHOST     || process.env.DB_HOST     || 'localhost';
  const port     = Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306);
  const user     = process.env.MYSQLUSER     || process.env.DB_USER     || 'root';
  const password = process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '';
  const database = process.env.MYSQLDATABASE || process.env.DB_NAME     || 'visil_db';

  console.log(`🔧 Conectando em ${host}:${port}/${database} como ${user}...`);

  const conn = await mysql.createConnection({ host, port, user, password, database });

  const sql = `
    CREATE TABLE IF NOT EXISTS alunos (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      nome          VARCHAR(255) NOT NULL,
      cursos        LONGTEXT NOT NULL,
      medalha       VARCHAR(50) NOT NULL,
      imagem_base64 LONGTEXT NULL,
      criado_em     DATETIME DEFAULT CURRENT_TIMESTAMP,
      atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_medalha (medalha),
      INDEX idx_nome (nome)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  try {
    await conn.query(sql);
    console.log('✅ Tabela "alunos" pronta (criada agora ou já existia).');
  } catch (err) {
    console.error('❌ Erro ao criar tabela alunos:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();
