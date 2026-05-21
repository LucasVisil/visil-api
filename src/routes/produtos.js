// =============================================================
// ROTAS — PRODUTOS (Store)
// =============================================================
// Usado por: StorePage.vue
// Endpoints:
//   GET    /produtos           — lista todos
//   GET    /produtos/:id       — busca um
//   POST   /produtos           — cria
//   PUT    /produtos/:id       — atualiza
//   DELETE /produtos/:id       — remove
// =============================================================

const express = require('express');
const { pool } = require('../db');

const router = express.Router();

// LISTAR
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nome, categoria, preco, emoji, imagem_base64 FROM produtos ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /produtos:', err);
    res.status(500).json({ error: 'Erro ao listar produtos' });
  }
});

// BUSCAR UM
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nome, categoria, preco, emoji, imagem_base64 FROM produtos WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Produto não encontrado' });
    res.json(rows[0]);
  } catch (err) {
    console.error('GET /produtos/:id:', err);
    res.status(500).json({ error: 'Erro ao buscar produto' });
  }
});

// CRIAR
router.post('/', async (req, res) => {
  try {
    const { nome, categoria, preco, emoji, imagem_base64 } = req.body;
    if (!nome || preco === undefined || preco === null) {
      return res.status(400).json({ error: 'nome e preco são obrigatórios' });
    }
    const [result] = await pool.query(
      `INSERT INTO produtos (nome, categoria, preco, emoji, imagem_base64)
       VALUES (?, ?, ?, ?, ?)`,
      [
        nome,
        categoria || 'Outros',
        Number(preco) || 0,
        emoji || '📦',
        imagem_base64 || null
      ]
    );
    res.status(201).json({
      id: result.insertId,
      nome, categoria, preco, emoji, imagem_base64
    });
  } catch (err) {
    console.error('POST /produtos:', err);
    res.status(500).json({ error: 'Erro ao criar produto' });
  }
});

// ATUALIZAR
router.put('/:id', async (req, res) => {
  try {
    const { nome, categoria, preco, emoji, imagem_base64 } = req.body;
    const [result] = await pool.query(
      `UPDATE produtos
       SET nome = ?, categoria = ?, preco = ?, emoji = ?, imagem_base64 = ?
       WHERE id = ?`,
      [
        nome,
        categoria || 'Outros',
        Number(preco) || 0,
        emoji || '📦',
        imagem_base64 || null,
        req.params.id
      ]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json({ id: Number(req.params.id), nome, categoria, preco, emoji, imagem_base64 });
  } catch (err) {
    console.error('PUT /produtos/:id:', err);
    res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
});

// DELETAR
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM produtos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /produtos/:id:', err);
    res.status(500).json({ error: 'Erro ao deletar produto' });
  }
});

module.exports = router;
