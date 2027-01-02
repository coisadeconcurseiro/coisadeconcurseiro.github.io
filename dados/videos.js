/*
  Vídeos de resolução das questões (YouTube).

  Cada linha liga o código de uma questão ao vídeo dela no YouTube.
  - yt: o código do vídeo, as 11 letras e números do link.
        Em https://youtube.com/shorts/AbCdEfGhIjK o código é AbCdEfGhIjK.
        Em https://www.youtube.com/watch?v=AbCdEfGhIjK também é AbCdEfGhIjK.
  - vertical: true para Shorts (9:16), false para vídeo deitado (16:9).
  - titulo: aparece no botão, para o aluno saber do que se trata.

  Este arquivo fica separado de questoes.js de propósito: a ferramenta
  atualizar_banco.py regera questoes.js, e assim os vídeos não se perdem.
*/
window.VIDEOS = {
  'DTRAB-141': { yt: 'xmkrp3GELeg', vertical: false, titulo: 'Greve sem aviso em serviço de água' },
  // 'DTRAB-141': { yt: 'AbCdEfGhIjK', vertical: true, titulo: 'Greve sem aviso em serviço de água' },
};

/* Quadro "Revisões em 1 vídeo" (Reta Final e Cursos por matéria): [código do vídeo no YouTube, título, duração, dia em que a capa sai], na ordem em que aparecem.
   O dia é "AAAA-MM-DD", à 0h de Brasília (os mesmos dias de dados/faixa.js); sem esse campo, a capa não sai. Sem nenhuma capa, o quadro some inteiro.
   Só videoaulas gratuitas: não pôr aqui apostila, resumo nem material à venda. */
window.REVISOES = [
  ["mla7ycd65us", "Regimento Interno do TRT 8 em 1 hora", "59min47s", "2027-01-18"],
  ["qf_5PUTblgU", "Regimento Interno do TRT 4 em 43 minutos, com Código de Conduta", "43min52s", "2027-02-01"],
  ["ISQLWu4TpJU", "Estudo de Caso: 7 casos resolvidos em 1 hora", "58min24s", "2027-02-01"],
  ["qLdWCqSnWpk", "Redação: 5 redações resolvidas em 1 hora", "59min15s", "2027-02-01"]
];
