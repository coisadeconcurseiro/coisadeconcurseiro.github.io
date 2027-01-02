/* Novidades do site (página "Novidades" e tarja no topo de Questões).
   Exceção (27/12/2026, pedido do José): os resumos do TRT 8 e do TRT 4 ficam em primeiro, na página e na tarja.
   A mais nova vem PRIMEIRO. Campos: id (único, nunca repetir; use data e hora, ex. "2026-12-16-2135"),
   data (AAAA-MM-DD), hora ("21h35" ou "" se não souber), t (título curto), p (lista de frases),
   b (opcional: botão no fim, [texto, endereço], ex. ["Conhecer as apostilas", "#/apostilas"]).
   Frase com prazo: no lugar de uma frase de p, use uma lista de pedaços; o pedaço ["texto", "fim"] some sozinho na data do fim.
   A tarja aparece para quem ainda não viu a novidade mais recente (marcação guardada no aparelho). */
window.NOVIDADES = [
  {
    id: "2026-12-26-1655", data: "2026-12-26", hora: "16h55",
    t: "Chegaram os resumos em PDF do TRT 8 e do TRT 4",
    p: [
      "Revisão rápida antes da prova, para Analista e Técnico: um resumo por página, feito com base no edital. Só resumos, sem questões.",
      ["Não inclui Língua Portuguesa, Matemática, Raciocínio Lógico e Informática.",
       ["No lançamento, 50% de desconto até 10/01/2027.", "2027-01-11T00:00:00-03:00"]]
    ],
    b: ["Ver os resumos", "#/apostilas/resumos"]
  },
  {
    id: "2027-01-02-1322", data: "2027-01-02", hora: "13h22",
    t: "Revisões em 1 vídeo e um nome novo: Cursos por matéria",
    p: [
      "Quatro vídeos longos e gratuitos para revisar antes da prova: Regimento Interno do TRT 8, Regimento Interno do TRT 4 com Código de Conduta, Estudo de Caso com 7 casos resolvidos e Redação com 5 redações resolvidas.",
      "Eles estão nos botões do alto de Questões, Ranking e Raio-X e, com as capas, na Reta Final e em Cursos por matéria. Toque para assistir no YouTube.",
      "Videoaulas agora se chama Cursos por matéria. As aulas e as suas marcações continuam iguais."
    ]
  },
  {
    id: "2027-01-02-1111", data: "2027-01-02", hora: "11h11",
    t: "Mais questões com a aula do assunto e mais aulas com \"Treinar\"",
    p: [
      "Mais questões agora abrem a aula do assunto, em Direito do Trabalho, Processo do Trabalho, Direito Administrativo, Direito Constitucional, Direito Previdenciário, Administração Pública, Noções de Legislação, Direitos Humanos, Pessoa com Deficiência e Noções de Informática. Responda à questão e toque no botão da aula para assistir.",
      "Mais aulas também têm o botão \"Treinar\", com as questões do assunto, em Videoaulas e nos cursos. Quando uma questão de outra matéria trata do mesmo assunto, ela também entra no treino."
    ]
  },
  {
    id: "2027-01-02-0918", data: "2027-01-02", hora: "9h18",
    t: "Língua Portuguesa: questões com a aula do assunto",
    p: [
      "As questões de Língua Portuguesa agora abrem a aula do curso sobre aquele assunto. Responda à questão e toque no botão da aula para assistir.",
      "Muitas aulas de Língua Portuguesa também têm o botão \"Treinar\", com as questões do assunto. Está em Videoaulas, no Curso TRTs Brasil e no Curso TRT-23 pós-edital."
    ]
  },
  {
    id: "2027-01-02-0409", data: "2027-01-02", hora: "4h09",
    t: "Língua Portuguesa em Videoaulas",
    p: [
      "Entrou em Videoaulas o curso completo de Língua Portuguesa, com 69 aulas gratuitas."
    ]
  },
  {
    id: "2027-01-02-0400", data: "2027-01-02", hora: "4h00",
    t: "Língua Portuguesa completa e mais 34 aulas de Noções de Informática",
    p: [
      "Língua Portuguesa, completa: 69 aulas no Curso TRTs Brasil e 69 no Curso TRT-23 pós-edital, para Analista e Técnico.",
      "Noções de Informática, mais aulas: no Curso TRTs Brasil, agora são 39 das 46 para Analista e Técnico; no Curso TRT-23 pós-edital, 37 das 44 para Analista e Técnico. As outras aparecem como \"Em produção\" e entram aos poucos.",
      "Todas as aulas são gratuitas."
    ]
  },
  {
    id: "2027-01-01-1746", data: "2027-01-01", hora: "17h46",
    t: "Administração Pública e Direito Previdenciário em Videoaulas",
    p: [
      "Entraram em Videoaulas os cursos de Noções de Administração Pública (51 aulas) e de Direito Previdenciário (49 aulas), gratuitos.",
      "Em Administração Pública, muitas aulas já têm o botão \"Treinar\", com as questões do assunto."
    ]
  },
  {
    id: "2027-01-01-1721", data: "2027-01-01", hora: "17h21",
    t: "Direito Administrativo: questões com a aula nova do assunto",
    p: [
      "As questões de Direito Administrativo agora abrem a aula do curso novo sobre aquele assunto. Responda à questão e toque no botão da aula para assistir.",
      "Em Videoaulas, o curso novo de Direito Administrativo, com 96 aulas gratuitas, entrou no lugar do antigo. Suas respostas, seu histórico e seus pontos continuam iguais."
    ]
  },
  {
    id: "2027-01-01-1647", data: "2027-01-01", hora: "16h47",
    t: "Direito Previdenciário e Direito Administrativo completos",
    p: [
      "Direito Previdenciário, completo: no Curso TRTs Brasil, 49 aulas para Analista e 11 para Técnico; no Curso TRT-23 pós-edital, 43 para Analista. Para Técnico do TRT-23, são 6 aulas, dentro de Direito Constitucional.",
      "Direito Administrativo, completo: no Curso TRTs Brasil, 96 aulas para Analista e Técnico; no Curso TRT-23 pós-edital, 95 para Analista e Técnico.",
      "Todas as aulas são gratuitas."
    ]
  },
  {
    id: "2026-12-30-1811", data: "2026-12-30", hora: "18h11",
    t: "Administração Pública completa e mais 51 aulas de Direito Administrativo",
    p: [
      "Administração Pública e Gestão de Pessoas, completo: no Curso TRTs Brasil, 51 aulas para Técnico e 13 para Analista; no Curso TRT-23 pós-edital, 39 para Técnico e 13 para Analista, conforme a lista de cada cargo.",
      "Direito Administrativo, primeiras 61 aulas: no Curso TRTs Brasil e no Curso TRT-23 pós-edital, para Analista e Técnico. As outras aulas da matéria aparecem como \"Em produção\" e entram aos poucos.",
      "Todas as aulas são gratuitas."
    ]
  },
  {
    id: "2026-12-29-2310", data: "2026-12-29", hora: "23h10",
    t: "Mais questões com a aula do assunto",
    p: [
      "Muitas questões de Administração Pública, Pessoa com Deficiência, Direitos Humanos e Noções de Legislação agora têm a aula do assunto. Responda à questão e toque no botão da aula para assistir.",
      "Em Videoaulas, entraram os cursos completos de Direitos Humanos (48 aulas) e de Pessoa com Deficiência (17 aulas), gratuitos."
    ]
  },
  {
    id: "2026-12-29-2220", data: "2026-12-29", hora: "22h20",
    t: "Mais aulas gratuitas: Legislação do TRT-23, Pessoa com Deficiência, Direitos Humanos e Administração Pública",
    p: [
      "Legislação do TRT-23, completa: 47 aulas, com o Regimento Interno. Estão em Noções de Legislação, no Curso TRT-23 pós-edital, para Analista e Técnico.",
      "Direitos da Pessoa com Deficiência, completo: 17 aulas no Curso TRTs Brasil e 15 no Curso TRT-23 pós-edital, para Analista e Técnico.",
      "Direitos Humanos, completo: 48 aulas no Curso TRTs Brasil, para Analista e Técnico.",
      "Administração Pública e Gestão de Pessoas, primeiras 39 aulas: no Curso TRTs Brasil, 39 para Técnico e 13 para Analista; no Curso TRT-23 pós-edital, 30 para Técnico e 13 para Analista."
    ]
  },
  {
    id: "2026-12-28-2100", data: "2026-12-28", hora: "21h00",
    t: "Curso de Direito Constitucional completo: 89 aulas gratuitas, com base nos editais dos TRTs",
    p: [
      "Curso TRTs Brasil: 89 aulas para Analista e 74 para Técnico.",
      "Curso TRT-23 pós-edital: 83 aulas para Analista e 79 para Técnico, conforme a lista de cada cargo."
    ]
  },
  {
    id: "2026-12-27-2136", data: "2026-12-27", hora: "21h36",
    t: "Curso de Processo do Trabalho completo: 118 aulas gratuitas, com base nos editais dos TRTs",
    p: [
      "Curso TRTs Brasil: 118 aulas para Analista e 94 para Técnico.",
      "Curso TRT-23 pós-edital: 110 aulas para Analista e 55 para Técnico, conforme a lista de cada cargo."
    ]
  },
  {
    id: "2026-12-26-1255", data: "2026-12-26", hora: "12h55",
    t: "Curso de Direito do Trabalho completo: 100 aulas gratuitas, com base nos editais dos TRTs",
    p: [
      "Curso TRTs Brasil: 100 aulas para Analista e 77 para Técnico.",
      "Curso TRT-23 pós-edital: 94 aulas para Analista e 62 para Técnico, conforme a lista de cada cargo."
    ]
  },
  {
    id: "2026-12-26-1136", data: "2026-12-26", hora: "11h36",
    t: "Direito do Trabalho com mais 35 videoaulas",
    p: [
      "Entraram mais 35 videoaulas de Direito do Trabalho, no Curso TRTs Brasil e no Curso TRT-23 pós-edital. Para Técnico, entraram as que fazem parte da lista do cargo.",
      "Curso TRTs Brasil: agora são 86 aulas em vídeo da matéria para Analista e 66 para Técnico.",
      "Curso TRT-23 pós-edital: agora são 84 para Analista e 54 para Técnico. Todas gratuitas."
    ]
  },
  {
    id: "2026-12-24-1140", data: "2026-12-24", hora: "11h40",
    t: "Chegaram as apostilas em PDF do TRT 23!",
    p: [
      ["Vocês pediram, e saiu: 12 matérias para Técnico Judiciário, com 4 volumes cada e mais de 3.400 questões comentadas.",
       ["No lançamento, 50% de desconto até 10/01/2027.", "2027-01-11T00:00:00-03:00"],
       "As videoaulas continuam gratuitas."]
    ],
    b: ["Ver os pacotes", "#/apostilas"]
  },
  {
    id: "2026-12-22-0125", data: "2026-12-22", hora: "1h25",
    t: "Direitos Humanos: mais 17 aulas",
    p: [
      "Entraram mais 17 aulas de Direitos Humanos, da interpretação dos tratados à visão geral do sistema interamericano. No Curso TRTs Brasil, já são 22 aulas no ar.",
      "No Curso TRT-23 pós-edital, as 7 aulas de Direitos Humanos já estão todas disponíveis, para Analista e Técnico. A aula sobre a Convenção sobre os Direitos das Pessoas com Deficiência está na matéria Pessoa com Deficiência, como no edital."
    ]
  },
  {
    id: "2026-12-22-0045", data: "2026-12-22", hora: "0h45",
    t: "Discursiva na Reta Final TRT-8 e TRT-4",
    p: [
      "A Reta Final do TRT-8 e do TRT-4 agora também tem a discursiva do seu cargo: Redação (35 aulas) para Técnico e Estudo de Caso (38 aulas) para Analista.",
      "Fica no fim da lista de matérias. São as mesmas aulas do Curso de Discursiva: a aula marcada num lugar vale em todos."
    ]
  },
  {
    id: "2026-12-22-0030", data: "2026-12-22", hora: "0h30",
    t: "Curso novo de Estudo de Caso: 38 aulas",
    p: [
      "Em \"Curso de Discursiva\", o Estudo de Caso agora é um curso novo e completo: 11 aulas de técnica e 27 casos resolvidos passo a passo.",
      "Ele também está no Curso TRTs Brasil e no Curso TRT-23 pós-edital, para Analista Judiciário – Área Judiciária.",
      "Ele substitui o curso anterior, de 21 casos, que continua disponível no canal do YouTube. Como os vídeos são outros, a contagem de aulas assistidas começa do zero.",
      "Em \"Corrija sua discursiva\", depois de treinar um dos 27 casos, você já pode abrir a aula com a resolução dele."
    ]
  },
  {
    id: "2026-12-21-2215", data: "2026-12-21", hora: "22h15",
    t: "41 aulas novas nos cursos",
    p: [
      "Discursiva – Redação completa: 35 aulas, da leitura da proposta à revisão final, com 15 redações resolvidas passo a passo.",
      "O item \"Curso de Discursiva\" do menu agora tem dois cursos: Redação e Estudo de Caso. A Redação também está no Curso TRTs Brasil e no Curso TRT-23 pós-edital (Técnico), e a aula marcada num lugar vale em todos.",
      "Direitos Humanos começou: as 5 primeiras aulas já estão no Curso TRTs Brasil.",
      "Direito Administrativo: entrou a aula sobre poder regulamentar.",
      "Em \"Corrija sua discursiva\", o botão \"Veja como funciona\" abre um vídeo de 3 minutos que explica tudo."
    ]
  },
  {
    id: "2026-12-21-1240", data: "2026-12-21", hora: "12h40",
    t: "Novo: Corrija sua discursiva",
    p: [
      "Escreva a sua redação ou o seu estudo de caso, e o site monta um pedido de correção com as regras do edital (TRT-8, TRT-4 ou TRT-23). Você cola o pedido no Claude ou no ChatGPT e recebe a nota estimada e os comentários.",
      "Quer treinar? Escolha um dos 27 estudos de caso ou a proposta de redação do nosso curso.",
      "Nos estudos de caso do curso, você ainda pode conferir a sua resposta ponto por ponto na calculadora de nota provável.",
      "A nota é uma estimativa para treino, não a nota oficial da banca. O item fica no menu, logo abaixo do Curso de Discursiva."
    ]
  },
  {
    id: "2026-12-20-1500", data: "2026-12-20", hora: "15h",
    t: "Cursos pós-edital e o novo Curso TRTs Brasil",
    p: [
      "O item \"Cursos Intensivos\" do menu agora se chama \"Cursos pós-edital\". O curso do TRT-23 passou a se chamar \"Curso TRT-23 pós-edital\" e continua igual: escolha o cargo, a matéria e a aula.",
      "Novo no menu: o \"Curso TRTs Brasil\", para Analista Judiciário – Área Judiciária e Técnico Judiciário – Área Administrativa. É para você se preparar antes de o edital do seu tribunal sair.",
      "As aulas novas do canal já estão nos cursos, com o botão \"Assistir\". As outras aparecem como \"Em produção\" e entram aos poucos.",
      "O site agora é para concursos públicos em geral. A banca aparece em cada curso, conforme o edital de cada concurso.",
      "Cronograma de cara nova: primeiro você escolhe o curso, depois o cargo, e só então aparece o seu plano. Você pode ter um cronograma em cada curso e em cada cargo, por exemplo um de longo prazo no Curso TRTs Brasil e outro de curto prazo na Reta Final.",
      "A aula que você marcar como feita num cronograma fica feita em todos os outros e também aparece como assistida nas páginas dos cursos. Assim você não repete aula.",
      "O Curso TRTs Brasil também entrou no Cronograma. Como ele não tem prova marcada, você escolhe até quando quer terminar, e o site monta o plano até essa data.",
      "Em todas as telas do Cronograma há o botão \"Voltar\" e o caminho de onde você está, para voltar um passo ou direto ao início."
    ]
  },
  {
    id: "2026-12-19-1845", data: "2026-12-19", hora: "18h45",
    t: "Cronograma novo: monte o seu plano a partir de um curso",
    p: [
      "O Cronograma agora é montado a partir de um curso do site: Reta Final TRT-8, Reta Final TRT-4 ou Curso TRT-23 pós-edital.",
      "Tudo já vem marcado (aulas, questões e todas as matérias). Desmarque o que você não quiser, e o site recalcula os dias e horários na hora. Na página há um passo a passo.",
      "Quem tinha um cronograma de teoria ou de questões precisa criar um novo, escolhendo um dos cursos."
    ]
  },
  {
    id: "2026-12-19-1730", data: "2026-12-19", hora: "17h30",
    t: "Curso TRT-23 pós-edital: aulas por cargo e por matéria",
    p: [
      "O Curso TRT-23 pós-edital já abre: escolha o cargo (Analista Judiciário – Área Judiciária ou Técnico Judiciário – Área Administrativa) e veja as aulas de cada matéria do edital.",
      "As aulas entram no canal aos poucos. A aula que já está no ar aparece com o botão \"Assistir\"; as outras aparecem como \"Em produção\".",
      "Algumas aulas vêm marcadas como \"complemento\": são um reforço. O assunto não aparece com esse nome no edital, mas ajuda a entender uma matéria que cai na prova."
    ]
  },
  {
    id: "2026-12-19-1400", data: "2026-12-19", hora: "14h",
    t: "Cursos pós-edital no site, com o TRT-23 em produção",
    p: [
      "O menu ganhou o item \"Cursos pós-edital\": cursos completos para tribunais com edital publicado, com o conteúdo de forma enxuta e direta ao ponto, sem enrolação.",
      "O Curso TRT-23 pós-edital (Mato Grosso), com prova em 16/05/2027, já aparece na página, com o aviso \"Em produção\".",
      "A Reta Final do TRT-8 e do TRT-4 continua igual, com as aulas na programação de sempre."
    ]
  },
  {
    id: "2026-12-17-1815", data: "2026-12-17", hora: "18h15",
    t: "Coisa de Concurseiro no seu celular, como aplicativo",
    p: [
      "Agora dá para instalar o site no celular, com um ícone na tela inicial. Ele abre em tela cheia, como um aplicativo, com a mesma conta e o mesmo progresso.",
      "Para instalar, abra o site no celular, toque no menu (☰) e depois em \"📲 Instalar o app\". No Android, o próprio celular pergunta se você quer instalar. No iPhone, o botão mostra o passo a passo pelo Safari.",
      "Não é preciso baixar nada de loja, e tudo o que for atualizado no site já aparece no app.",
      "Pelo computador, o site continua igual, no mesmo endereço."
    ]
  },
  {
    id: "2026-12-17-0730", data: "2026-12-17", hora: "7h30",
    t: "Reta Final de Português, Matemática e Informática",
    p: [
      "A Reta Final do TRT-8 e do TRT-4 ganhou as matérias de Conhecimentos Gerais, para Analista e Técnico: Língua Portuguesa (8 temas), Matemática e Raciocínio Lógico (5 temas) e Noções de Informática (5 temas).",
      "Cada vídeo comenta uma questão inédita no padrão da FCC, que também está no site, e mostra no quadro o que pode cair sobre o tema.",
      "Sai um vídeo por dia em cada matéria, às 8h de Brasília, de 17/12 a 24/12. Antes disso, o tema aparece com o aviso \"Em breve\" e o dia."
    ]
  },
  {
    id: "2026-12-16-2135", data: "2026-12-16", hora: "21h35",
    t: "Português, Matemática e Informática no site, e TRT-23 em breve",
    p: [
      "Três matérias novas, com 220 questões inéditas no padrão FCC: Língua Portuguesa (100), Matemática e Raciocínio Lógico (60) e Noções de Informática (60).",
      "Os Simulados agora podem incluir 20 questões de Conhecimentos Gerais, além das 40 de Específicos. A nota segue os pesos da prova objetiva do TRT-8 (Gerais peso 1, Específicos peso 2).",
      "Nas questões com texto de apoio, o texto pode ser recolhido e aberto pela setinha.",
      "Os atalhos do topo de Questões (Videoaulas, Reta Final, Curso de Discursiva e Simulados) agora têm o botão \"Voltar para Questões\".",
      "Saiu o edital do TRT-23 (Mato Grosso), com prova em 16/05/2027. A Reta Final do TRT-23 já aparece na página Reta Final, com o aviso \"Em breve\".",
      "Nova página Novidades no menu, para você acompanhar o que muda no site."
    ]
  },
  {
    id: "2026-12-16-1920", data: "2026-12-16", hora: "19h20",
    t: "Menu novo e tesoura nos itens",
    p: [
      "Reta Final, Videoaulas e Curso de Discursiva ganharam lugar próprio no menu, e a tela de Questões tem atalhos para eles.",
      "A Reta Final mostra a cor de cada tribunal e quantos dias faltam para a prova.",
      "A tesoura, para riscar o que você já descartou, agora também funciona nos itens I, II, III das questões."
    ]
  },
  {
    id: "2026-12-13", data: "2026-12-13", hora: "",
    t: "Reta Final TRT-8 e TRT-4",
    p: [
      "A Reta Final foi dividida em dois cartões, um para a prova de cada tribunal, com escolha de cargo (Analista Judiciário ou Técnico).",
      "Cada vídeo é liberado à 0h de Brasília do dia programado; antes disso, aparece \"Em breve\"."
    ]
  }
];
