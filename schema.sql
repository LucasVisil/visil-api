-- =============================================================
-- BANCO DE DADOS VISIL — Schema Inicial
-- =============================================================
-- Este script:
-- 1. Apaga o banco antigo (visil_hub) se ele existir
-- 2. Cria o novo banco (visil_db)
-- 3. Cria as 3 tabelas: produtos, parceiros, curriculos
-- =============================================================

-- Apaga o banco antigo (descomente a linha abaixo se quiser eliminá-lo)
DROP DATABASE IF EXISTS visil_hub;

-- Cria o novo banco
DROP DATABASE IF EXISTS visil_db;
CREATE DATABASE visil_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE visil_db;

-- -------------------------------------------------------------
-- TABELA: produtos (Store)
-- -------------------------------------------------------------
-- imagem_base64 usa LONGTEXT (até 4GB) para armazenar
-- a string completa "data:image/jpeg;base64,..." ou
-- "data:image/png;base64,..." enviada pelo frontend.
-- -------------------------------------------------------------
CREATE TABLE produtos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(255) NOT NULL,
  categoria     VARCHAR(100) NOT NULL DEFAULT 'Outros',
  preco         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  emoji         VARCHAR(16) DEFAULT '📦',
  imagem_base64 LONGTEXT NULL,
  criado_em     DATETIME DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_categoria (categoria),
  INDEX idx_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- TABELA: parceiros
-- -------------------------------------------------------------
CREATE TABLE parceiros (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(255) NOT NULL,
  segmento      VARCHAR(100) NOT NULL DEFAULT 'Outros',
  descricao     VARCHAR(500) NULL,
  endereco      VARCHAR(500) NULL,
  whatsapp      VARCHAR(50) NULL,
  site          VARCHAR(500) NULL,
  imagem_base64 LONGTEXT NULL,
  criado_em     DATETIME DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_segmento (segmento),
  INDEX idx_nome (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- TABELA: alunos (LAB Visil — banco de talentos)
-- -------------------------------------------------------------
-- cursos: JSON (array de strings) com os cursos marcados no
-- checklist de cadastro, armazenado como texto.
-- -------------------------------------------------------------
CREATE TABLE alunos (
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

-- -------------------------------------------------------------
-- TABELA: curriculos
-- -------------------------------------------------------------
-- dados_json: JSON com todos os campos do formulário
-- pdf_arquivo: o PDF gerado pelo backend (LONGBLOB ~ 4GB)
-- -------------------------------------------------------------
CREATE TABLE curriculos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(255) NOT NULL,
  email         VARCHAR(255) NOT NULL,
  telefone      VARCHAR(50) NOT NULL,
  dados_json    LONGTEXT NOT NULL,
  pdf_arquivo   LONGBLOB NULL,
  data_envio    VARCHAR(20) NOT NULL,
  criado_em     DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_data_envio (data_envio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------------
-- DADOS DE EXEMPLO (opcional — remova se não quiser)
-- -------------------------------------------------------------
INSERT INTO produtos (nome, categoria, preco, emoji) VALUES
  ('Cabo USB-C 1m', 'Cabos', 19.90, '🔌'),
  ('Carregador 20W', 'Carregadores', 49.90, '⚡'),
  ('Fone Bluetooth', 'Áudio', 89.90, '🎧');

INSERT INTO parceiros (nome, segmento, descricao, whatsapp) VALUES
  ('Padaria do Zé', 'Alimentacao', 'Padaria artesanal', '(11) 99999-0001'),
  ('Mercadinho Bom Preço', 'Mercado', 'Mercado de bairro', '(11) 99999-0002');
