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
