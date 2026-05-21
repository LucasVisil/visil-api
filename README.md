# Visil API

API REST que substitui o banco antigo `visil_hub` por um novo banco `visil_db`. Atende as páginas **Store**, **Parceiros** e **Currículos** do projeto Vue.

**Stack:** Node.js 18+ · Express · MySQL2 · PDFKit

---

## 1. O que mudou

| Antes (visil_hub) | Agora (visil_db) |
|---|---|
| Banco confuso, sem persistência confiável | Banco limpo com 3 tabelas claras |
| PDF gerado só no frontend (jsPDF) | PDF gerado **no backend** (PDFKit) e salvo no MySQL |
| Imagens limitadas | `LONGTEXT` aceita JPG/PNG em base64 sem dor |

**Tabelas criadas:** `produtos`, `parceiros`, `curriculos`.

---

## 2. Estrutura do projeto

```
visil-api/
├── package.json
├── schema.sql              ← roda só uma vez para criar tabelas
├── .env.example
├── .gitignore
└── src/
    ├── server.js           ← servidor Express
    ├── db.js               ← pool MySQL
    ├── init-db.js          ← cria as tabelas em qualquer ambiente
    ├── routes/
    │   ├── produtos.js
    │   ├── parceiros.js
    │   └── curriculos.js
    └── utils/
        └── pdfGenerator.js ← gera o PDF do currículo
```

---

## 3. Rodar localmente

```bash
# 1. Instalar dependências
cd visil-api
npm install

# 2. Configurar variáveis (copie o exemplo e ajuste se precisar)
cp .env.example .env
# senha padrão já está como visil2025

# 3. Criar o banco e as tabelas
npm run init-db

# 4. Subir a API
npm start
```

A API sobe em `http://localhost:3000`. Teste com `curl http://localhost:3000/`.

---

## 4. Deploy no Railway

### 4.1. Criar o banco MySQL no Railway

1. Entre no seu projeto Railway → **+ New** → **Database** → **MySQL**.
2. Railway provisiona automaticamente as variáveis:
   - `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`
3. O código já lê essas variáveis — não precisa configurar nada.

### 4.2. Deploy do código da API

**Opção A — via GitHub (recomendado):**
1. Crie um repositório no GitHub e suba a pasta `visil-api/`.
2. No Railway: **+ New** → **GitHub Repo** → escolha o repo.
3. Em **Variables**, garanta que as variáveis do MySQL estejam ligadas (Railway faz isso sozinho ao usar a opção "Add Variable Reference" → MySQL).
4. Adicione manualmente: `CORS_ORIGIN=*` (ou o domínio do seu site Vue).
5. Railway detecta `package.json`, instala e roda `npm start`.

**Opção B — via Railway CLI:**
```bash
npm install -g @railway/cli
railway login
railway link            # vincula ao seu projeto
railway up              # faz o deploy
```

### 4.3. Inicializar as tabelas no Railway

Após o primeiro deploy, abra o **terminal do Railway** (botão "..." → "Open terminal" no serviço) e rode:

```bash
npm run init-db
```

Pronto. As tabelas estão criadas. Não precisa rodar de novo.

### 4.4. Pegar a URL pública

No Railway, em **Settings** → **Networking** → **Generate Domain**. Vai gerar algo como `https://visil-api-production.up.railway.app`.

> Essa URL **já é** a que o seu frontend usa. Se for diferente, atualize a constante `API` em **StorePage.vue**, **ParceirosPage.vue**, **FormCurriculo.vue** e **AdminCurriculosPage.vue**.

---

## 5. Endpoints

### Produtos (Store)
| Método | Rota | Descrição |
|---|---|---|
| GET    | `/produtos`       | Lista todos |
| GET    | `/produtos/:id`   | Busca um |
| POST   | `/produtos`       | Cria |
| PUT    | `/produtos/:id`   | Atualiza |
| DELETE | `/produtos/:id`   | Remove |

**Body (POST/PUT):**
```json
{
  "nome": "Cabo USB-C",
  "categoria": "Cabos",
  "preco": 19.90,
  "emoji": "🔌",
  "imagem_base64": "data:image/jpeg;base64,/9j/4AAQ..."
}
```

### Parceiros
| Método | Rota | Descrição |
|---|---|---|
| GET    | `/parceiros`     | Lista todos |
| GET    | `/parceiros/:id` | Busca um |
| POST   | `/parceiros`     | Cria |
| PUT    | `/parceiros/:id` | Atualiza |
| DELETE | `/parceiros/:id` | Remove |

**Body (POST/PUT):**
```json
{
  "nome": "Padaria do Zé",
  "segmento": "Alimentacao",
  "descricao": "Padaria artesanal",
  "endereco": "Rua X, 123",
  "whatsapp": "(11) 99999-0000",
  "site": "https://...",
  "imagem_base64": "data:image/png;base64,iVBOR..."
}
```

### Currículos
| Método | Rota | Descrição |
|---|---|---|
| GET    | `/curriculos`        | Lista todos |
| GET    | `/curriculos/:id`    | Busca um |
| GET    | `/curriculos/:id/pdf`| **Baixa o PDF** gerado |
| POST   | `/curriculos`        | Cria (e gera o PDF) |
| DELETE | `/curriculos/:id`    | Remove |

Ao criar um currículo, o servidor:
1. Salva os dados na tabela `curriculos`
2. **Gera o PDF automaticamente** (com PDFKit) e armazena como `LONGBLOB`
3. Retorna `pdf_url` para download

---

## 6. Imagens (JPG/PNG)

O frontend (StorePage e ParceirosPage) já envia as imagens como `data:image/jpeg;base64,...` ou `data:image/png;base64,...` no campo `imagem_base64`.

A API:
- Armazena em coluna `LONGTEXT` (suporta arquivos de qualquer tamanho razoável).
- Aceita até **15 MB por requisição** (configurado em `server.js`).
- Quando o frontend lê `GET /produtos`, recebe a string e usa direto no `<img :src="produto.imagem_base64" />` — já está implementado.

**Recomendação:** comprima as imagens antes do upload (até 500 KB cada). Imagens muito grandes deixam a listagem lenta.

---

## 7. Importante

- **Senha do MySQL local:** `visil2025` (já configurada no `.env.example`).
- **CORS:** por padrão está `*` (libera tudo). Em produção, troque para o domínio do seu site Vue.
- **Senha admin do frontend:** continua sendo `visil2025` no Vue (não tem ligação com a senha do banco).
- O frontend continua salvando os currículos também no `localStorage` como backup — pode remover isso depois que confirmar que a API está estável.

---

## 8. Testando rapidamente

```bash
# Listar produtos (deve vir vazio ou com os 3 produtos de exemplo)
curl https://SUA-API.up.railway.app/produtos

# Criar um produto
curl -X POST https://SUA-API.up.railway.app/produtos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Teste","categoria":"Cabos","preco":10.50,"emoji":"🔌"}'

# Listar parceiros
curl https://SUA-API.up.railway.app/parceiros

# Criar um currículo (gera o PDF automaticamente)
curl -X POST https://SUA-API.up.railway.app/curriculos \
  -H "Content-Type: application/json" \
  -d '{
    "nome":"João Silva",
    "email":"joao@ex.com",
    "telefone":"(11) 99999-9999",
    "dados_json":"{\"nome\":\"João Silva\",\"email\":\"joao@ex.com\",\"telefone\":\"(11)99999-9999\",\"estadoCivil\":\"Solteiro(a)\"}",
    "data_envio":"21/05/2026"
  }'

# Baixar o PDF do currículo de id 1
curl https://SUA-API.up.railway.app/curriculos/1/pdf -o curriculo.pdf
```
