// =============================================================
// ROTAS — PARCEIROS
// =============================================================
// Usado por: ParceirosPage.vue
// Endpoints:
//   GET    /parceiros           — lista todos
//   GET    /parceiros/:id       — busca um
//   POST   /parceiros           — cria
//   PUT    /parceiros/:id       — atualiza
//   DELETE /parceiros/:id       — remove
// =============================================================

const express = require('express');
const { pool } = require('../db');

const router = express.Router();

const COLS = 'id, nome, segmento, descricao, endereco, whatsapp, site, imagem_base64';

// LISTAR
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${COLS} FROM parceiros ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /parceiros:', err);
    res.status(500).json({ error: 'Erro ao listar parceiros' });
  }
});

// BUSCAR UM
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${COLS} FROM parceiros WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Parceiro não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /parceiros/:id:', err);
    res.status(500).json({ error: 'Erro ao buscar parceiro' });
  }
});

// CRIAR
router.post('/', async (req, res) => {
  try {
    const { nome, segmento, descricao, endereco, whatsapp, site, imagem_base64 } = req.body;
    if (!nome) return res.status(400).json({ error: 'nome é obrigatório' });

    const [result] = await pool.query(
      `INSERT INTO parceiros (nome, segmento, descricao, endereco, whatsapp, site, imagem_base64)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nome,
        segmento || 'Outros',
        descricao || null,
        endereco || null,
        whatsapp || null,
        site || null,
        imagem_base64 || null
      ]
    );
    res.status(201).json({
      id: result.insertId,
      nome, segmento, descricao, endereco, whatsapp, site, imagem_base64
    });
  } catch (err) {
    console.error('POST /parceiros:', err);
    res.status(500).json({ error: 'Erro ao criar parceiro' });
  }
});

// ATUALIZAR
router.put('/:id', async (req, res) => {
  try {
    const { nome, segmento, descricao, endereco, whatsapp, site, imagem_base64 } = req.body;
    const [result] = await pool.query(
      `UPDATE parceiros
       SET nome = ?, segmento = ?, descricao = ?, endereco = ?,
           whatsapp = ?, site = ?, imagem_base64 = ?
       WHERE id = ?`,
      [
        nome,
        segmento || 'Outros',
        descricao || null,
        endereco || null,
        whatsapp || null,
        site || null,
        imagem_base64 || null,
        req.params.id
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Parceiro não encontrado' });
    }
    res.json({ id: Number(req.params.id), nome, segmento, descricao, endereco, whatsapp, site, imagem_base64 });
  } catch (err) {
    console.error('PUT /parceiros/:id:', err);
    res.status(500).json({ error: 'Erro ao atualizar parceiro' });
  }
});

// DELETAR
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM parceiros WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Parceiro não encontrado' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /parceiros/:id:', err);
    res.status(500).json({ error: 'Erro ao deletar parceiro' });
  }
});

module.exports = router;
