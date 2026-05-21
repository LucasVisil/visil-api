// =============================================================
// ROTAS — CURRÍCULOS
// =============================================================
// Usado por: FormCurriculo.vue e AdminCurriculosPage.vue
// Endpoints:
//   GET    /curriculos           — lista todos
//   GET    /curriculos/:id       — busca um
//   GET    /curriculos/:id/pdf   — baixa o PDF gerado no backend
//   POST   /curriculos           — cria (e já gera o PDF)
//   DELETE /curriculos/:id       — remove
// =============================================================

const express = require('express');
const { pool } = require('../db');
const { gerarPDFCurriculo } = require('../utils/pdfGenerator');

const router = express.Router();

// LISTAR (sem o PDF para não pesar a resposta)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, nome, email, telefone, dados_json, data_envio, criado_em
       FROM curriculos ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /curriculos:', err);
    res.status(500).json({ error: 'Erro ao listar currículos' });
  }
});

// BUSCAR UM
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, nome, email, telefone, dados_json, data_envio, criado_em
       FROM curriculos WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Currículo não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /curriculos/:id:', err);
    res.status(500).json({ error: 'Erro ao buscar currículo' });
  }
});

// BAIXAR O PDF gerado no backend
router.get('/:id/pdf', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT nome, pdf_arquivo FROM curriculos WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Currículo não encontrado' });
    if (!rows[0].pdf_arquivo) return res.status(404).json({ error: 'PDF não disponível' });

    const nomeArquivo = `Curriculo_${(rows[0].nome || 'sem_nome').replace(/\s+/g, '_')}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${nomeArquivo}"`);
    res.send(rows[0].pdf_arquivo);
  } catch (err) {
    console.error('GET /curriculos/:id/pdf:', err);
    res.status(500).json({ error: 'Erro ao baixar PDF' });
  }
});

// CRIAR — recebe os dados e já gera o PDF
router.post('/', async (req, res) => {
  try {
    const { nome, email, telefone, dados_json, data_envio } = req.body;
    if (!nome || !email || !telefone) {
      return res.status(400).json({ error: 'nome, email e telefone são obrigatórios' });
    }

    // Garante que dados_json é string
    const dadosString = typeof dados_json === 'string'
      ? dados_json
      : JSON.stringify(dados_json || {});

    // Gera o PDF no backend
    let pdfBuffer = null;
    try {
      const cv = JSON.parse(dadosString);
      pdfBuffer = await gerarPDFCurriculo(cv);
    } catch (e) {
      console.error('⚠️  Não foi possível gerar o PDF:', e.message);
      // Segue salvando mesmo sem PDF, para não perder o currículo
    }

    const dataEnvio = data_envio || new Date().toLocaleDateString('pt-BR');

    const [result] = await pool.query(
      `INSERT INTO curriculos (nome, email, telefone, dados_json, pdf_arquivo, data_envio)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome, email, telefone, dadosString, pdfBuffer, dataEnvio]
    );

    res.status(201).json({
      id: result.insertId,
      nome, email, telefone,
      data_envio: dataEnvio,
      pdf_gerado: pdfBuffer !== null,
      pdf_url: pdfBuffer ? `/curriculos/${result.insertId}/pdf` : null
    });
  } catch (err) {
    console.error('POST /curriculos:', err);
    res.status(500).json({ error: 'Erro ao salvar currículo' });
  }
});

// DELETAR
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM curriculos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Currículo não encontrado' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /curriculos/:id:', err);
    res.status(500).json({ error: 'Erro ao deletar currículo' });
  }
});

module.exports = router;
