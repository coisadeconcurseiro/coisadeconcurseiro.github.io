/* Corrija sua discursiva (21/12/2026) — regras de correção de cada edital ABERTO.
   Regra do José: só entram editais abertos; o edital sai da lista sozinho no dia seguinte à prova ("prova").
   Fonte: capítulos das Provas Discursivas dos editais de abertura (FCC) que estão no projeto.
   Para acrescentar um edital novo: copie um bloco, troque os dados e confira cada número no edital. */
window.CORRECAO = {
  bancas: { FCC: 'Fundação Carlos Chagas (FCC)' },
  editais: [
    {
      id: 'trt8', banca: 'FCC', nome: 'TRT-8 (Pará e Amapá)', prova: '2027-01-17',
      caso: { cargos: 'Analista Judiciário – Área Judiciária e Analista Judiciário – Área Judiciária – Especialidade Oficial de Justiça Avaliador Federal', min: 15, max: 30, item: 'Capítulo 12' },
      redacao: { cargos: 'Técnico Judiciário – Área Administrativa (e Agente da Polícia Judicial), Analista Judiciário – Área Administrativa e as especialidades de Apoio Especializado', min: 20, max: 30, item: 'Capítulo 13', pontuacao: true }
    },
    {
      id: 'trt4', banca: 'FCC', nome: 'TRT-4 (Rio Grande do Sul)', prova: '2027-01-31',
      caso: { cargos: 'Analista Judiciário – Área Judiciária e Analista Judiciário – Área Judiciária – Especialidade Oficial de Justiça Avaliador Federal', min: 20, max: 30, item: 'Capítulo 13' },
      redacao: { cargos: 'Técnico Judiciário – Área Administrativa (e Agente de Polícia Judicial), Analista Judiciário – Área Administrativa e as especialidades de Apoio Especializado', min: 20, max: 30, item: 'Capítulo 14', pontuacao: false }
    },
    {
      id: 'trt23', banca: 'FCC', nome: 'TRT-23 (Mato Grosso)', prova: '2027-05-16',
      caso: { cargos: 'Analista Judiciário – Área Judiciária', min: 20, max: 30, item: 'Capítulo 12' },
      redacao: { cargos: 'Técnico Judiciário – Área Administrativa, Analista Judiciário – Área Judiciária – Especialidade Oficial de Justiça Avaliador Federal e as especialidades de Apoio Especializado', min: 20, max: 30, item: 'Capítulo 13', pontuacao: false }
    }
  ]
};
