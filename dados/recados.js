/* Recado dentro da conta, só para quem está na lista de avisos das apostilas (avisoapostilas). Aparece uma vez, ao entrar no site.

   PARA REAPROVEITAR quando saírem outras apostilas, troque aqui e mude o ?v= deste arquivo no index.html:
     id          novo a cada recado, nunca repetido (até 40 letras, números ou hífens). É o id que faz o recado aparecer de novo para todos da lista.
     pedidosAte  só vê quem pediu o aviso ANTES deste momento (hora de Brasília). Use a hora em que as apostilas novas entraram à venda.
     titulo      título do recado.
     texto       frases do recado, juntas num parágrafo. Frase com prazo: ["frase", "fim"]; ela some sozinha na data do fim.
     botao       [texto do botão, endereço].
   Sem recado no momento: window.RECADO_APOST = null;
   Não muda regra do Firebase. O painel do administrador mostra sempre a situação do recado atual. */
window.RECADO_APOST = {
  id: "trt23-2026-12",
  pedidosAte: "2026-12-27T22:12:00-03:00",
  titulo: "As apostilas que você pediu já estão disponíveis",
  texto: [
    "Já temos os pacotes em PDF para Analista e Técnico do TRT 23.",
    ["No lançamento, 50% de desconto com o cupom LANCAMENTO50.", "2027-01-11T00:00:00-03:00"]
  ],
  botao: ["Ver as apostilas", "#/apostilas"]
};
