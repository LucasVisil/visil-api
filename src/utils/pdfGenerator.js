// =============================================================
// GERADOR DE PDF — Currículos
// =============================================================
// Reproduz o layout do jsPDF que estava no frontend
// (AdminCurriculosPage.vue), porém aqui no servidor com PDFKit.
// =============================================================

const PDFDocument = require('pdfkit');

/**
 * Gera um Buffer com o PDF do currículo.
 * @param {object} cv — dados do currículo (mesmo formato do dados_json)
 * @returns {Promise<Buffer>}
 */
function gerarPDFCurriculo(cv) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks = [];

      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // ---------- HEADER azul ----------
      doc.rect(0, 0, doc.page.width, 90).fill('#2563eb');
      doc.fillColor('#FFFFFF')
         .font('Helvetica-Bold').fontSize(22)
         .text(cv.nome || 'Sem nome', 50, 30);
      doc.font('Helvetica').fontSize(10)
         .text(`${cv.email || ''}  ·  ${cv.telefone || ''}`, 50, 60);

      doc.fillColor('#000000');
      doc.y = 110;

      // ---------- DADOS PESSOAIS ----------
      secao(doc, 'DADOS PESSOAIS');
      linha(doc, `Estado Civil: ${cv.estadoCivil || ''}`);
      const dataNasc = cv.dataNascimento
        ? cv.dataNascimento.split('-').reverse().join('/')
        : '';
      linha(doc, `Data de Nascimento: ${dataNasc}`);
      const endereco =
        `${cv.rua || ''}, ${cv.numero || ''}` +
        (cv.complemento ? ' - ' + cv.complemento : '') +
        ` - ${cv.bairro || ''}, ${cv.cidade || ''}/${cv.estado || ''}` +
        ` - CEP: ${cv.cep || ''}`;
      linha(doc, `Endereço: ${endereco}`);

      // ---------- OBJETIVO ----------
      secao(doc, 'OBJETIVO PROFISSIONAL');
      linha(doc, cv.objetivoTipo === 'padrao'
        ? 'À disposição da empresa.'
        : (cv.objetivoTexto || ''));

      // ---------- CARTA DE APRESENTAÇÃO ----------
      if (cv.cartaApresentacao === 'sim') {
        secao(doc, 'CARTA DE APRESENTAÇÃO');
        linha(doc,
          'Busco uma oportunidade nesta conceituada empresa, com o compromisso ' +
          'de aplicar minhas habilidades e demonstrar dedicação e excelência ' +
          'em todas as tarefas que me forem confiadas.'
        );
      }

      // ---------- FORMAÇÃO ----------
      if (Array.isArray(cv.formacoes) && cv.formacoes.length > 0) {
        secao(doc, 'FORMAÇÃO ACADÊMICA');
        cv.formacoes.forEach((f) => {
          linha(doc, `${f.nivel || ''} — ${f.curso || ''}`, true);
          linha(doc, `  ${f.instituicao || ''}  ·  Conclusão: ${f.anoConclusao || ''}`);
          doc.moveDown(0.3);
        });
      }

      // ---------- EXPERIÊNCIA ----------
      if (Array.isArray(cv.experiencias) && cv.experiencias.length > 0) {
        secao(doc, 'EXPERIÊNCIA PROFISSIONAL');
        cv.experiencias.forEach((e) => {
          if (e.primeiroEmprego) {
            linha(doc, 'Primeiro Emprego');
          } else {
            linha(doc, `${e.empresa || ''} — ${e.cargo || ''}`, true);
            linha(doc, `  Período: ${e.inicio || ''} a ${e.fim || ''}`);
          }
          doc.moveDown(0.3);
        });
      }

      // ---------- RODAPÉ ----------
      doc.moveDown(2);
      doc.fontSize(8).fillColor('#999999')
         .text(
           'Currículo gerado pela Consultoria Visil  ·  visil.negocios@gmail.com  ·  (11) 98702-8524',
           50, doc.y, { align: 'center', width: doc.page.width - 100 }
         );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

// ---------- Utilitários internos ----------
function secao(doc, titulo) {
  doc.moveDown(0.6);
  doc.strokeColor('#2563eb').lineWidth(0.8)
     .moveTo(50, doc.y).lineTo(545, doc.y).stroke();
  doc.moveDown(0.3);
  doc.fillColor('#2563eb').font('Helvetica-Bold').fontSize(12)
     .text(titulo, 50);
  doc.fillColor('#000000').font('Helvetica');
  doc.moveDown(0.2);
}

function linha(doc, texto, negrito = false) {
  doc.font(negrito ? 'Helvetica-Bold' : 'Helvetica').fontSize(11)
     .fillColor('#000000')
     .text(texto, 50, doc.y, { width: 495 });
}

module.exports = { gerarPDFCurriculo };
