// =============================================================
// VISIL API — Servidor principal
// =============================================================
// Stack: Node.js + Express + MySQL2 + PDFKit
// =============================================================

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testarConexao } = require('./db');
const produtosRoutes = require('./routes/produtos');
const parceirosRoutes = require('./routes/parceiros');
const curriculosRoutes = require('./routes/curriculos');
const alunosRoutes = require('./routes/alunos');

const app = express();
const PORT = process.env.PORT || 3000;

// ----------------------------------------------------------
// CORS — libera o frontend (Vue) a chamar a API
// ----------------------------------------------------------
const origens = (process.env.CORS_ORIGIN || '*').split(',').map(s => s.trim());
app.use(cors({
  origin: origens.includes('*') ? '*' : origens,
  credentials: false
}));

// ----------------------------------------------------------
// Body parsers
// ----------------------------------------------------------
// Limite alto porque o frontend envia imagens em base64
// dentro do JSON (produtos e parceiros)
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// ----------------------------------------------------------
// Rota raiz — health check
// ----------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    nome: 'Visil API',
    versao: '1.0.0',
    status: 'online',
    endpoints: {
      produtos:   '/produtos',
      parceiros:  '/parceiros',
      curriculos: '/curriculos',
      alunos:     '/alunos'
    }
  });
});

app.get('/health', (req, res) => res.json({ ok: true, ts: Date.now() }));

// ----------------------------------------------------------
// Rotas das entidades
// ----------------------------------------------------------
app.use('/produtos',   produtosRoutes);
app.use('/parceiros',  parceirosRoutes);
app.use('/curriculos', curriculosRoutes);
app.use('/alunos',     alunosRoutes);

// ----------------------------------------------------------
// 404
// ----------------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada', path: req.path });
});

// ----------------------------------------------------------
// Tratador global de erros (ex.: JSON inválido)
// ----------------------------------------------------------
app.use((err, req, res, next) => {
  console.error('💥 Erro:', err.message);
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Payload muito grande. Reduza o tamanho da imagem ou aumente o limite.'
    });
  }
  res.status(500).json({ error: 'Erro interno', detalhe: err.message });
});

// ----------------------------------------------------------
// Sobe o servidor
// ----------------------------------------------------------
app.listen(PORT, async () => {
  console.log(`🚀 Visil API rodando na porta ${PORT}`);
  await testarConexao();
});
