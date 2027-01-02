/* FAIXA DE BOTÕES do alto de Questões, Ranking e Raio-X (02/01/2027). Lista única: o que mudar aqui muda nas três páginas.
   A ordem da lista é a ordem na tela. Depois de mudar, trocar o ?v= de dados/faixa.js no index.html.

   Campos de cada botão:
   - id: apelido fixo, só letras, números e hífen. Nunca repetir nem mudar: é por ele que o aparelho lembra quem já clicou.
   - nome: o que aparece no botão.   - link: endereço do site ("#/...") ou do YouTube ("https://youtu.be/...": ganha o sinal ▶ e abre em outra aba).
   - ic: desenho do botão, para link do site (reta, intensivo, disc, simulados, aulas, brasil, questoes, livro, crono, cadernos, raiox, ranking).
   - sai: (opcional) "AAAA-MM-DD", o dia em que o botão sai, à 0h de Brasília.
   - troca: (opcional) { em: "AAAA-MM-DD", nome, link }: nesse dia, à 0h de Brasília, o botão passa a ter esse nome e esse link.
   - novo: novidade, com o brilho dourado até o primeiro clique.
     REGRA DO JOSÉ (02/01/2027): todo botão novo entra marcado como novidade, a não ser que ele diga o contrário.
     Por isso, quem não tem este campo JÁ BRILHA. Para não brilhar, escrever novo: false.

   Não pôr aqui nenhum link de apostila, resumo ou material à venda. */
window.FAIXA = [
  { id: "video-regimento-trt8", nome: "Regimento TRT 8 em 1 hora", link: "https://youtu.be/mla7ycd65us", sai: "2027-01-18" },
  { id: "video-regimento-trt4", nome: "Regimento TRT 4 em 43 min", link: "https://youtu.be/qf_5PUTblgU", sai: "2027-02-01" },
  { id: "video-redacao-5", nome: "5 redações resolvidas", link: "https://youtu.be/qLdWCqSnWpk", sai: "2027-02-01" },
  { id: "video-casos-7", nome: "7 estudos de caso", link: "https://youtu.be/ISQLWu4TpJU", sai: "2027-02-01" },
  { id: "reta-final", nome: "Reta Final TRT 8 e TRT 4", link: "#/aulas/reta", ic: "reta", novo: false, sai: "2027-02-01",
    troca: { em: "2027-01-18", nome: "Reta Final TRT 4", link: "#/aulas/reta/4" } },
  { id: "pos-edital-trt23", nome: "Pós-edital TRT 23", link: "#/intensivos/23", ic: "intensivo", novo: false },
  { id: "curso-redacao", nome: "Curso de Redação", link: "#/aulas/discursiva/redacao", ic: "disc", novo: false },
  { id: "curso-estudo-de-caso", nome: "Curso de Estudo de Caso", link: "#/aulas/discursiva/caso", ic: "disc", novo: false },
  { id: "simulados", nome: "Simulados", link: "#/simulados", ic: "simulados", novo: false },
  { id: "cursos-por-materia", nome: "Cursos por matéria", link: "#/aulas", ic: "aulas", novo: false },
  { id: "curso-trts-brasil", nome: "Curso TRTs Brasil", link: "#/trtsbrasil", ic: "brasil", novo: false }
];
