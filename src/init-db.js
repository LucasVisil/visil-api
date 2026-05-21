// =============================================================
// INIT-DB — Script para criar as tabelas em qualquer ambiente
// =============================================================
// Executa o schema.sql contra o banco configurado nas variáveis
// de ambiente. Útil no Railway (rodar uma vez após criar o
// plugin MySQL) e também no desenvolvimento local.
//
// Uso:
//   node src/init-db.js
// =============================================================

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
  const host     = process.env.MYSQLHOST     || process.env.DB_HOST     || 'localhost';
  const port     = Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306);
  const user     = process.env.MYSQLUSER     || process.env.DB_USER     || 'root';
  const password = process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '';
  const database = process.env.MYSQLDATABASE || process.env.DB_NAME     || 'visil_db';

  console.log(`🔧 Conectando em ${host}:${port} como ${user}...`);

  // Conecta SEM selecionar banco (porque o schema cria o banco)
  const conn = await mysql.createConnection({
    host, port, user, password,
    multipleStatements: true
  });

  const schemaPath = path.join(__dirname, '..', 'schema.sql');
  let sql = fs.readFileSync(schemaPath, 'utf8');

  // No Railway o banco é gerenciado: NÃO podemos dropar/criar bancos.
  // Detecta isso e ajusta o script.
  if (process.env.MYSQLDATABASE) {
    console.log(`ℹ️  Railway detectado — usando o banco "${database}" diretamente.`);
    sql = sql
      .replace(/DROP DATABASE IF EXISTS visil_hub;?/gi, '')
      .replace(/DROP DATABASE IF EXISTS visil_db;?/gi, '')
      .replace(/CREATE DATABASE visil_db[\s\S]*?;/gi, '')
      .replace(/USE visil_db;?/gi, `USE \`${database}\`;`);
  }

  try {
    await conn.query(sql);
    console.log('✅ Banco inicializado com sucesso!');
  } catch (err) {
    console.error('❌ Erro ao inicializar banco:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
})();
