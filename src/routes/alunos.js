// =============================================================
// ROTAS — ALUNOS (Banco de Talentos, LAB Visil)
// =============================================================
// Usado por: LabPage.vue (Guia B — banco de talentos)
// Endpoints:
//   GET    /alunos           — lista todos
//   GET    /alunos/:id       — busca um
//   POST   /alunos           — cria
//   PUT    /alunos/:id       — atualiza
//   DELETE /alunos/:id       — remove
// =============================================================

const express = require('express');
const { pool } = require('../db');

const router = express.Router();

const COLS = 'id, nome, cursos, medalha, imagem_base64';

function paraSaida(row) {
  let cursos = [];
  try {
    cursos = JSON.parse(row.cursos || '[]');
  } catch {
    cursos = [];
  }
  return { ...row, cursos };
}

// LISTAR
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${COLS} FROM alunos ORDER BY id DESC`
    );
    res.json(rows.map(paraSaida));
  } catch (err) {
    console.error('GET /alunos:', err);
    res.status(500).json({ error: 'Erro ao listar alunos' });
  }
});

// BUSCAR UM
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${COLS} FROM alunos WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Aluno não encontrado' });
    res.json(paraSaida(rows[0]));
  } catch (err) {
    console.error('GET /alunos/:id:', err);
    res.status(500).json({ error: 'Erro ao buscar aluno' });
  }
});

// CRIAR
router.post('/', async (req, res) => {
  try {
    const { nome, cursos, medalha, imagem_base64 } = req.body;
    if (!nome) return res.status(400).json({ error: 'nome é obrigatório' });
    if (!medalha) return res.status(400).json({ error: 'medalha é obrigatória' });
    if (!Array.isArray(cursos) || cursos.length === 0) {
      return res.status(400).json({ error: 'cursos é obrigatório e deve ser uma lista não vazia' });
    }

    const [result] = await pool.query(
      `INSERT INTO alunos (nome, cursos, medalha, imagem_base64)
       VALUES (?, ?, ?, ?)`,
      [nome, JSON.stringify(cursos), medalha, imagem_base64 || null]
    );
    res.status(201).json({
      id: result.insertId,
      nome, cursos, medalha, imagem_base64
    });
  } catch (err) {
    console.error('POST /alunos:', err);
    res.status(500).json({ error: 'Erro ao criar aluno' });
  }
});

// ATUALIZAR
router.put('/:id', async (req, res) => {
  try {
    const { nome, cursos, medalha, imagem_base64 } = req.body;
    if (!nome) return res.status(400).json({ error: 'nome é obrigatório' });
    if (!medalha) return res.status(400).json({ error: 'medalha é obrigatória' });
    if (!Array.isArray(cursos) || cursos.length === 0) {
      return res.status(400).json({ error: 'cursos é obrigatório e deve ser uma lista não vazia' });
    }

    const [result] = await pool.query(
      `UPDATE alunos
       SET nome = ?, cursos = ?, medalha = ?, imagem_base64 = ?
       WHERE id = ?`,
      [nome, JSON.stringify(cursos), medalha, imagem_base64 || null, req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }
    res.json({ id: Number(req.params.id), nome, cursos, medalha, imagem_base64 });
  } catch (err) {
    console.error('PUT /alunos/:id:', err);
    res.status(500).json({ error: 'Erro ao atualizar aluno' });
  }
});

// DELETAR
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM alunos WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Aluno não encontrado' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /alunos/:id:', err);
    res.status(500).json({ error: 'Erro ao deletar aluno' });
  }
});

module.exports = router;
