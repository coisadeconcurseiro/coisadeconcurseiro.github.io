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

/* Enunciados do nosso curso (acervo de Discursiva), para o aluno treinar (21/12/2026). [código da aula, tema, enunciado].
   Só o enunciado; a resolução fica na videoaula. Quando a aula tiver vídeo liberado (dados/intensivos.js), o site mostra o link "Compare com a resolução". */
window.CORRECAO.casos = {
"caso": [
[
"DISCE-A012",
"Mandado de segurança contra tutela de urgência",
"Rita ajuizou reclamação trabalhista contra a empresa Sigma, alegando dispensa discriminatória, e pediu reintegração. Antes da sentença, o juiz concedeu tutela de urgência e determinou a reintegração imediata. A empresa pretende interpor recurso contra essa decisão e, se não for possível, impetrar mandado de segurança. Semanas depois, porém, o juiz proferiu a sentença, confirmando a reintegração. Com base na CLT e na jurisprudência do TST, responda: (a) cabe recurso imediato contra a decisão que concedeu a tutela? (b) qual o meio adequado para impugná-la antes da sentença? (c) o que acontece com esse meio após a sentença, e como a empresa deve agir a partir dela? Responda em 15 a 30 linhas."
],
[
"DISCE-A013",
"IDPJ e sócio retirante na execução",
"Mário ajuizou reclamação trabalhista em 10/03/2024 contra Alfa Comércio Ltda., empresa para a qual trabalhou de 02/03/2020 a 10/07/2023. A sentença de procedência transitou em julgado. Na execução, todas as tentativas de penhora de bens da empresa foram frustradas. O exequente requereu, por simples petição, a inclusão dos sócios no polo passivo. Segundo a Junta Comercial, Ana integra a sociedade desde a sua constituição, e Carlos dela se retirou, com alteração contratual averbada em 15/08/2022. O juiz deferiu o pedido e determinou o bloqueio imediato das contas bancárias de Carlos, sem que ele fosse citado ou ouvido. Inconformado, Carlos interpôs recurso sem garantir o juízo.\n\nCom base na CLT e no CPC, analise fundamentadamente:\n(a) a regularidade do procedimento adotado;\n(b) a responsabilidade de Carlos, indicando a ordem e os limites;\n(c) o recurso cabível e a necessidade de garantia do juízo.\n\nResponda em 15 a 30 linhas."
],
[
"DISCE-A014",
"Depósito recursal e preparo",
"A empresa Delta, microempresa, foi condenada em reclamação trabalhista e interpôs recurso ordinário dentro do prazo. No mesmo ato, comprovou o depósito recursal pela metade do valor e afirmou que poderia substituí-lo por seguro garantia judicial. Quanto às custas, a empresa só comprovou o recolhimento três dias depois de terminado o prazo recursal. Com base na CLT, analise: (a) a validade do depósito recursal pela metade; (b) a possibilidade de substituir o depósito por seguro garantia judicial; (c) a consequência do recolhimento das custas fora do prazo. Responda em 15 a 30 linhas."
],
[
"DISCE-A015",
"Audiência: arquivamento, custas, perempção e revelia",
"Pedro ajuizou reclamação trabalhista contra a empresa Gama e obteve os benefícios da justiça gratuita. Na audiência, Pedro não compareceu, e a reclamação foi arquivada. Ele não justificou a ausência nos 15 dias seguintes, e o juiz o condenou ao pagamento das custas. Meses depois, Pedro ajuizou nova reclamação, com os mesmos pedidos, sem pagar as custas. Na audiência dessa nova ação, a empresa não compareceu, mas o seu advogado estava presente, com contestação e documentos. Com base na CLT, responda: (a) a condenação de Pedro em custas foi correta? (b) a nova ação pode prosseguir sem o pagamento das custas? (c) quais as consequências da ausência da empresa, presente o seu advogado? Responda em 15 a 30 linhas."
],
[
"DISCE-A016",
"Justiça gratuita e honorários periciais e de sucumbência",
"Lúcia, beneficiária da justiça gratuita, ajuizou reclamação trabalhista pedindo adicional de insalubridade e horas extras. A perícia concluiu que não havia insalubridade, e o pedido de horas extras foi julgado procedente. A sentença condenou Lúcia a pagar os honorários periciais e honorários de sucumbência ao advogado da empresa, determinando o desconto dos dois valores do crédito de horas extras. A empresa não foi condenada em honorários. Com base na CLT e na jurisprudência do STF, responda: (a) Lúcia responde pelos honorários periciais? (b) é válido o desconto dos honorários de sucumbência do crédito obtido na ação? (c) a empresa deve honorários ao advogado de Lúcia? Responda em 15 a 30 linhas."
],
[
"DISCE-A017",
"Dirigente sindical e inquérito para apuração de falta grave",
"Marcos, empregado da empresa Ômega, registrou candidatura a cargo de direção do sindicato em 05/02/2025 e foi eleito suplente, para mandato de três anos. Em 12/08/2025, acusado de agredir fisicamente um colega no local de trabalho, foi suspenso pela empresa. O departamento jurídico cogitou dispensá-lo de imediato por justa causa, mas a empresa ajuizou inquérito para apuração de falta grave em 20/09/2025. Com base na CLT e na jurisprudência, responda: (a) Marcos, eleito suplente, tem garantia de emprego? Em que período? (b) a empresa poderia dispensá-lo diretamente por justa causa? (c) o inquérito foi ajuizado a tempo? Responda em 15 a 30 linhas."
],
[
"DISCE-A018",
"Terceirização e responsabilidade da Administração Pública",
"Em 2023, o Município Alfa contratou a empresa Brilho, com base na Lei 14.133/2021, para prestar serviços contínuos de limpeza com dedicação exclusiva de mão de obra. Joana trabalhou como auxiliar de limpeza nesse contrato até 2025, quando foi dispensada e a Brilho não pagou as verbas rescisórias nem recolheu as contribuições previdenciárias. Na ação contra a Brilho e o Município, Joana provou que o sindicato havia notificado formalmente o Município sobre atrasos salariais e que o Município nada fez. O Município alegou que a lei afasta qualquer responsabilidade sua. Com base na Lei 14.133/2021 e na jurisprudência, responda: (a) o Município responde pelas verbas trabalhistas? De que forma? (b) a quem cabe provar a falha na fiscalização? A prova foi feita? (c) qual a responsabilidade do Município pelas contribuições previdenciárias? Responda em 15 a 30 linhas."
],
[
"DISCE-A019",
"Garantia de emprego da gestante e do acidentado",
"Paula, empregada da empresa Delta por prazo indeterminado, sofreu acidente do trabalho e ficou afastada por 40 dias, recebendo auxílio-doença acidentário, que cessou em 10/03/2025. Em 15/07/2025, foi dispensada sem justa causa. Semanas depois, exames mostraram que ela já estava grávida na data da dispensa, fato que nem ela nem a empresa conheciam. Paula ajuizou ação em 20/08/2025 pedindo a reintegração. Com base na legislação e na jurisprudência, responda: (a) Paula tinha garantia de emprego pelo acidente? Até quando? (b) o desconhecimento da gravidez afasta a garantia da gestante? (c) cabe a reintegração pedida? Responda em 15 a 30 linhas."
],
[
"DISCE-A020",
"Banco de horas, sobreaviso e tempo à disposição",
"Rui, técnico de manutenção da empresa Sigma, assinou acordo individual escrito de banco de horas, com compensação no prazo de até dez meses. Nos fins de semana, fica em escala de plantão em casa, com o celular da empresa, aguardando ser chamado a qualquer momento. Além disso, chega vinte minutos antes do horário para trocar de uniforme na empresa, embora a empresa permita que ele venha uniformizado de casa. Com base na CLT e na jurisprudência, responda: (a) o banco de horas é válido? (b) o plantão de fim de semana gera algum direito? Qual? (c) os vinte minutos da troca de uniforme são tempo à disposição? Responda em 15 a 30 linhas."
],
[
"DISCE-A021",
"Acidente de trabalho e dano extrapatrimonial",
"Pedro, operador de prensa da empresa Kappa, perdeu dois dedos da mão direita em acidente do trabalho. A perícia apurou que a empresa havia retirado a proteção da máquina para acelerar a produção. Pedro pediu indenização por danos materiais e por dano moral. Em defesa, a empresa alegou que Pedro já recebe benefício acidentário do INSS, que os dois pedidos não podem ser cumulados e que o valor do dano moral não pode ultrapassar os limites do art. 223-G, § 1º, da CLT. Com base na Constituição, na CLT e na jurisprudência do STF, responda: (a) a empresa deve indenizar, apesar do benefício do INSS? (b) os pedidos podem ser cumulados? (c) o juiz está limitado aos valores do art. 223-G, § 1º? Responda em 15 a 30 linhas."
],
[
"DISCE-A022",
"Ação rescisória contra acordo homologado",
"Ana e a empresa Lambda celebraram acordo em audiência, homologado pelo juiz, com quitação do contrato de trabalho. Meses depois, Ana afirmou que sua vontade foi viciada e quer desfazer o acordo. Seu advogado sugeriu interpor recurso ordinário contra a homologação. Ana está desempregada e não tem como arcar com despesas do processo sem prejuízo do próprio sustento. Com base na CLT e na jurisprudência do TST, responda: (a) cabe recurso ordinário contra a homologação do acordo? (b) qual é a via adequada para desfazer o acordo? (c) essa via exige depósito prévio? Ana terá de fazê-lo? Responda em 15 a 30 linhas."
],
[
"DISCE-A023",
"Prescrição bienal, quinquenal, do FGTS e intercorrente",
"Carlos trabalhou para a empresa Ômega de 10/03/2015 a 15/01/2024, data do fim do contrato, já computado o aviso prévio. Em 20/12/2025, ajuizou reclamação trabalhista pedindo horas extras e depósitos de FGTS não feitos durante todo o contrato. A sentença foi favorável a Carlos, mas, na execução, ele foi intimado para indicar bens do devedor e ficou inerte por mais de dois anos. Com base na Constituição, na CLT e na jurisprudência, responda: (a) a ação foi ajuizada no prazo? (b) desde quando as horas extras e o FGTS podem ser cobrados? (c) o juiz pode declarar de ofício a prescrição na execução? Responda em 15 a 30 linhas."
],
[
"DISCE-A024",
"Embargos à execução e agravo de petição",
"Na execução movida contra a empresa Beta, a empresa foi intimada da penhora de seus bens na quarta-feira, 07/05/2025. Apresentou embargos à execução na sexta-feira, 16/05/2025, e o juiz os rejeitou por intempestivos. Inconformada, a empresa interpôs agravo de petição impugnando todo o cálculo, sem indicar as matérias nem os valores de que discordava. Não houve feriado no período. Com base na CLT, responda: (a) os embargos foram apresentados no prazo? (b) qual é o recurso cabível contra a decisão dos embargos, e em que prazo? (c) o agravo de petição interposto deve ser recebido? Responda em 15 a 30 linhas."
],
[
"DISCE-A025",
"Equiparação salarial e igualdade salarial",
"Bruna e Paulo são analistas da empresa Sigma, no mesmo estabelecimento, com igual produtividade e a mesma perfeição técnica. Paulo foi admitido em janeiro de 2016 e está na função desde janeiro de 2021; Bruna foi admitida em março de 2018 e está na função desde junho de 2022. Paulo recebe salário maior, e a empresa não tem quadro de carreira nem plano de cargos e salários. Bruna também indicou como paradigma Rita, que exerceu a função até 2019 e saiu da empresa. A prova mostrou que a diferença salarial decorria de discriminação por sexo. Com base na CLT, responda: (a) Bruna tem direito à equiparação com Paulo? (b) Rita pode servir de paradigma? (c) além das diferenças salariais, o que a discriminação gera? Responda em 15 a 30 linhas."
],
[
"DISCE-A026",
"Rescisão indireta por falta de FGTS e mora salarial",
"Lia trabalha na empresa Zeta. Há oito meses a empresa não deposita o FGTS, e os salários vêm sendo pagos com atraso. Lia continua trabalhando e ajuizou ação pedindo o reconhecimento da rescisão indireta do contrato. Em defesa, a empresa alegou que Lia tolerou a situação por meses, o que afastaria a falta grave por falta de imediatidade, e que, se quisesse a rescisão, ela deveria ter deixado o emprego antes de ajuizar a ação. Com base na CLT e na jurisprudência do TST, responda: (a) a falta de depósitos do FGTS autoriza a rescisão indireta? (b) a demora de Lia afasta a falta grave? (c) Lia pode continuar trabalhando até a decisão? Responda em 15 a 30 linhas."
],
[
"DISCE-A027",
"Sucessão de empregadores e grupo econômico",
"Rui trabalhou para a empresa Alfa de 2020 a 2025. Em 2024, a empresa Beta comprou a Alfa e manteve as mesmas atividades e os mesmos empregados. O contrato de compra diz que as dívidas anteriores à venda são da antiga dona, e não há prova de fraude na transferência. Rui ajuizou ação cobrando horas extras de 2022 e 2023 contra a Beta, a Alfa e a empresa Gama, que tem os mesmos sócios da Beta, mas atua em ramo sem nenhuma ligação com ela. Com base na CLT, responda: (a) a Beta responde pelas horas extras de 2022 e 2023? (b) a Alfa também responde? (c) a Gama responde como integrante de grupo econômico? Responda em 15 a 30 linhas."
],
[
"DISCE-A028",
"Teletrabalho: regime, jornada e despesas",
"Lia foi contratada em 2021 para trabalhar na sede da empresa. Em 2023, a empresa enviou um comunicado transferindo-a para o teletrabalho, sem a concordância dela e sem aditivo contratual. Desde então, Lia trabalha em casa e recebe por produção, e cumpre, em média, dez horas por dia. Não há contrato escrito sobre equipamentos e despesas, e Lia paga sozinha o computador, a internet e a energia usados no trabalho. Com base na CLT, responda: (a) a mudança para o teletrabalho foi regular? (b) Lia tem direito a horas extras? (c) quem deve arcar com os equipamentos e as despesas? Responda em 15 a 30 linhas."
],
[
"DISCE-A029",
"Negociado sobre o legislado: limites da norma coletiva",
"O sindicato dos empregados e a empresa Delta firmaram acordo coletivo com três cláusulas. A primeira reduz para trinta minutos o intervalo para refeição dos empregados que trabalham oito horas por dia. A segunda fixa o adicional de horas extras em 30% sobre a hora normal. A terceira não indica nenhuma vantagem dada aos empregados em troca das duas primeiras, e por isso um empregado pede a nulidade do acordo inteiro. Com base na CLT, responda: (a) a cláusula do intervalo é válida? (b) a cláusula do adicional de horas extras é válida? (c) a falta de contrapartida anula o acordo? Responda em 15 a 30 linhas."
],
[
"DISCE-A030",
"Greve em serviço essencial",
"Os empregados do Hospital Vida decidiram em assembleia entrar em greve por reajuste salarial. O sindicato avisou o hospital e os pacientes com 48 horas de antecedência e paralisou todos os setores, inclusive a emergência, sem manter equipes mínimas. O hospital descontou os dias parados, e os empregados pedem o pagamento desses dias. Com base na Lei 7.783/1989, responda: (a) o aviso prévio da greve foi suficiente? (b) a paralisação total foi regular? (c) os dias parados devem ser pagos? Responda em 15 a 30 linhas."
],
[
"DISCE-A031",
"PAD na Lei 8.112: prescrição, afastamento e instâncias",
"Pedro, servidor público federal, praticou em 2019 uma infração punível com demissão. A chefia só tomou conhecimento do fato em março de 2022, e o processo disciplinar foi instaurado em fevereiro de 2026. A autoridade afastou Pedro do cargo por noventa dias, sem remuneração, para que não influísse na apuração. Na ação penal pelo mesmo fato, Pedro foi absolvido por falta de provas, e a defesa pede o arquivamento do processo disciplinar. Com base na Lei 8.112/1990, responda: (a) a pretensão punitiva está prescrita? (b) o afastamento foi regular? (c) a absolvição penal impede a punição administrativa? Responda em 15 a 30 linhas."
],
[
"DISCE-A032",
"Trabalho em condição análoga à de escravo",
"Em operação de fiscalização do Ministério do Trabalho e Emprego numa fazenda, os auditores encontraram doze trabalhadores. Eles cumpriam jornadas de catorze horas, sem folga, dormiam em barracos de lona, sem banheiro nem água potável, tinham os documentos guardados pelo gerente e não podiam sair enquanto não pagassem dívidas da cantina da fazenda. Os trabalhadores foram resgatados. Com base na Constituição e na legislação federal, responda: (a) a situação caracteriza trabalho em condição análoga à de escravo? (b) os trabalhadores resgatados têm direito a seguro-desemprego? (c) que consequência a Constituição prevê para a propriedade? Responda em 15 a 30 linhas."
],
[
"DISCE-A033",
"Competência da Justiça do Trabalho",
"Três ações foram propostas na mesma cidade. Na primeira, Ana pede à empresa Beta indenização por dano moral decorrente de acidente sofrido no trabalho. Na segunda, a empresa Beta pede a anulação de multa aplicada pela fiscalização do trabalho. Na terceira, dois sindicatos disputam qual deles representa os empregados do comércio local. O advogado de Beta sustenta que só as ações entre empregado e empregador são da Justiça do Trabalho. Com base na Constituição Federal, responda se compete à Justiça do Trabalho julgar: (a) a ação de Ana; (b) a ação de Beta contra a multa; (c) a disputa entre os sindicatos. Responda em 15 a 30 linhas."
],
[
"DISCE-A034",
"Recurso ordinário e recurso de revista: cabimento e pressupostos",
"Na reclamação de Davi contra a empresa Gama, o juiz indeferiu a prova pericial pedida pela empresa, que quis recorrer de imediato. Depois, a sentença julgou os pedidos procedentes. A empresa recorreu e o Tribunal Regional manteve a sentença. Gama quer levar o caso ao tribunal superior, alegando que o acórdão regional violou literalmente uma lei federal. Com base na CLT, responda: (a) cabia recurso imediato contra o indeferimento da perícia? (b) qual recurso cabia contra a sentença, e em que prazo? (c) qual recurso cabe contra o acórdão regional, e o que a empresa precisa demonstrar? Responda em 15 a 30 linhas."
],
[
"DISCE-A035",
"Jornada 12x36 e trabalho intermitente",
"O hospital Gama tem dois empregados em regimes especiais. Lia trabalha doze horas seguidas por trinta e seis de descanso, regime ajustado por acordo individual escrito; um feriado caiu num dia do seu plantão, e ela pede o pagamento em dobro. Téo tem contrato intermitente; foi convocado na véspera do serviço e não respondeu, e o hospital considerou que o silêncio significava aceitação. Com base na CLT, responda: (a) o regime de Lia é válido? (b) Lia tem direito ao feriado em dobro? (c) a convocação de Téo foi regular, e qual o efeito do silêncio? Responda em 15 a 30 linhas."
],
[
"DISCE-A036",
"Justa causa e suas modalidades",
"A empresa Ômega dispensou três empregados por justa causa. Caio faltou sem justificativa várias vezes e, antes da dispensa, recebeu duas advertências e uma suspensão. Bia enviou a uma concorrente o projeto sigiloso de um produto ainda não lançado. Rui cometeu uma falta em janeiro; a empresa soube no mesmo dia, mas só o dispensou em junho, pelo mesmo fato. Com base na CLT, responda: (a) a justa causa de Caio é válida? (b) em que hipótese se enquadra a conduta de Bia? (c) a dispensa de Rui é válida? Responda em 15 a 30 linhas."
],
[
"DISCE-A037",
"Responsabilidade civil do Estado",
"Uma ambulância do Município, dirigida pelo servidor Lucas em serviço, atropelou o ciclista Marcos. A perícia concluiu que Lucas dirigia acima da velocidade permitida e que Marcos atravessou o cruzamento com o sinal vermelho para ele. O Município alega que não responde, porque não houve culpa da administração. Com base na Constituição Federal e no Código Civil, responda: (a) o Município responde pelos danos? (b) a conduta de Marcos afeta a indenização? (c) o Município pode cobrar de Lucas o que pagar? Responda em 15 a 30 linhas."
],
[
"DISCE-A038",
"Execução provisória e penhora",
"A sentença condenou a empresa Sigma a pagar verbas rescisórias a Paula, e Sigma interpôs recurso ordinário, ainda não julgado. Paula requereu o início imediato da execução. Citada, Sigma ofereceu seguro-garantia judicial no valor da dívida. Paula pediu que o valor do seguro fosse cobrado da seguradora e liberado a ela de imediato. Com base na CLT, responda: (a) é possível executar antes do julgamento do recurso? (b) Sigma pode garantir a execução com seguro-garantia judicial? (c) o pedido de liberação imediata do dinheiro pode ser atendido nessa fase? Responda em 15 a 30 linhas."
]
],
"redacao": [
[
"DISCR-A019",
"A digitalização dos serviços públicos e o risco de exclusão de parte da população",
"Texto I — Lei nº 14.129/2021, art. 14: “A prestação digital dos serviços públicos deverá ocorrer por meio de tecnologias de amplo acesso pela população, inclusive pela de baixa renda ou residente em áreas rurais e isoladas, sem prejuízo do direito do cidadão a atendimento presencial.”\nTexto II — Segundo o IBGE, em 2025, 17,7 milhões de pessoas de 10 anos ou mais não usaram a internet. Entre elas, o motivo mais citado foi não saber utilizá-la (44,9%); entre os idosos que não a usaram, esse motivo chegou a 66,5%. No mesmo ano, 41,1% dos usuários da internet a utilizaram para acessar algum serviço público. (PNAD Contínua, divulgada em 2/7/2026)\nTexto III — Dona Lúcia, de 68 anos, foi a um posto de atendimento pedir a segunda via de um documento. Ouviu que agora era “só pelo aplicativo”. Voltou para casa com um endereço eletrônico anotado num papel e a sensação de que o serviço continuava lá, mas a porta tinha mudado de lugar. (texto elaborado para esta aula)\n\nCom base nas ideias presentes nos textos acima, redija um texto dissertativo-argumentativo sobre o tema: A digitalização dos serviços públicos e o risco de exclusão de parte da população. Seu texto deve ter de 20 a 30 linhas."
]
]
};

/* Calculadora de nota provável (21/12/2026): grade provável de cada caso do curso, montada a partir do rascunho da aula.
   [parte (i = introdução, a, b, c), ponto esperado, fundamento, peso]. Os pesos somam 10. NÃO é a grade oficial da banca. */
window.CORRECAO.grades = {
"DISCE-A012": [
[
"i",
"Tutela concedida antes da sentença é decisão interlocutória",
"CLT, art. 893, § 1º",
1.0
],
[
"a",
"Não cabe recurso imediato: a interlocutória só é revista no recurso contra a decisão definitiva",
"CLT, art. 893, § 1º",
3.0
],
[
"b",
"Cabe mandado de segurança, por não haver recurso próprio",
"Súmula 414, II, TST",
3.0
],
[
"c",
"Com a sentença, o mandado de segurança perde o objeto",
"Súmula 414, III, TST",
1.5
],
[
"c",
"A partir da sentença, impugnar por recurso ordinário",
"Súmula 414, I, TST",
1.5
]
],
"DISCE-A013": [
[
"i",
"Inclusão de sócio na execução exige o incidente de desconsideração da personalidade jurídica",
"CLT, art. 855-A; CPC, arts. 133 a 137",
1.0
],
[
"a",
"Procedimento irregular: o juiz deferiu sem instaurar o incidente",
"CLT, art. 855-A; CPC, art. 134",
1.0
],
[
"a",
"O sócio deve ser citado para se manifestar e requerer provas em 15 dias, e o processo fica suspenso",
"CPC, art. 135; CLT, art. 855-A, § 2º",
1.0
],
[
"a",
"Bloqueio antes da citação só como tutela de urgência cautelar, com decisão fundamentada",
"CLT, art. 855-A, § 2º; CPC, arts. 300 e 301",
1.0
],
[
"b",
"Responsabilidade subsidiária, na ordem: empresa, sócios atuais (Ana) e, por último, os retirantes",
"CLT, art. 10-A, I a III",
0.75
],
[
"b",
"Ação ajuizada em 10/03/2024, dentro de 2 anos da averbação da saída (até 15/08/2024)",
"CLT, art. 10-A, caput",
0.75
],
[
"b",
"Responde só pelas obrigações do período em que foi sócio (até 15/08/2022)",
"CLT, art. 10-A, caput",
0.75
],
[
"b",
"Se houver fraude na alteração societária, a responsabilidade é solidária",
"CLT, art. 10-A, parágrafo único",
0.75
],
[
"c",
"Cabe agravo de petição contra a decisão do incidente na execução",
"CLT, art. 855-A, § 1º, II; art. 897, a",
1.5
],
[
"c",
"Não é preciso garantir o juízo",
"CLT, art. 855-A, § 1º, II",
1.5
]
],
"DISCE-A014": [
[
"i",
"Preparo = depósito recursal + custas",
"CLT, arts. 899 e 789",
1.0
],
[
"a",
"Válido: microempresa recolhe o depósito pela metade",
"CLT, art. 899, § 9º",
1.5
],
[
"a",
"Mas não é isenta: a isenção é só para beneficiário da gratuidade, entidade filantrópica e empresa em recuperação judicial",
"CLT, art. 899, § 10",
1.5
],
[
"b",
"Sim: o depósito pode ser substituído por fiança bancária ou seguro garantia judicial",
"CLT, art. 899, § 11",
3.0
],
[
"c",
"As custas devem ser pagas e comprovadas dentro do prazo do recurso",
"CLT, art. 789, § 1º",
1.5
],
[
"c",
"Comprovou 3 dias depois: falta preparo e o recurso é deserto",
"CLT, art. 789, § 1º",
1.5
]
],
"DISCE-A015": [
[
"i",
"Ausência das partes na audiência tem as consequências do art. 844 da CLT",
"CLT, art. 844",
1.0
],
[
"a",
"Correta: o reclamante ausente paga as custas, ainda que beneficiário da gratuidade",
"CLT, art. 844, § 2º",
1.5
],
[
"a",
"Exceção: justificar a ausência em 15 dias, o que não houve; regra mantida pelo STF",
"CLT, art. 844, § 2º; STF, ADI 5766",
1.5
],
[
"b",
"Não: pagar as custas é condição para propor nova ação",
"CLT, art. 844, § 3º",
1.5
],
[
"b",
"Ressalva: dois arquivamentos seguidos geram a perda do direito de ação por 6 meses",
"CLT, arts. 731 e 732",
1.5
],
[
"c",
"Regra: revelia e confissão; com o advogado presente, aceitam-se a defesa e os documentos",
"CLT, art. 844, caput e § 5º",
3.0
]
],
"DISCE-A016": [
[
"i",
"Gratuidade de justiça e despesas do processo: arts. 790-B e 791-A da CLT, à luz da ADI 5766",
"CLT, arts. 790-B e 791-A; STF, ADI 5766",
1.0
],
[
"a",
"Não: cobrar honorários periciais do beneficiário da gratuidade é inconstitucional",
"STF, ADI 5766; CLT, art. 790-B",
3.0
],
[
"b",
"Não se desconta do crédito: a cobrança fica suspensa por 2 anos",
"CLT, art. 791-A, § 4º; STF, ADI 5766",
3.0
],
[
"c",
"Sim: na procedência parcial há sucumbência recíproca, sem compensação, entre 5% e 15%",
"CLT, art. 791-A, caput e § 3º",
3.0
]
],
"DISCE-A017": [
[
"i",
"Dirigente sindical tem garantia de emprego",
"CLT, art. 543, § 3º",
1.0
],
[
"a",
"Sim, inclusive o suplente: desde o registro da candidatura (05/02/2025) até 1 ano após o fim do mandato",
"CLT, art. 543, § 3º",
3.0
],
[
"b",
"Não: a dispensa por falta grave exige inquérito para apuração de falta grave",
"CLT, art. 494; Súmula 379, TST",
3.0
],
[
"c",
"Prazo de 30 dias da suspensão: terminava em 11/09/2025; ajuizado em 20/09, fora do prazo",
"CLT, art. 853",
1.5
],
[
"c",
"O prazo é decadencial: decai o direito de apurar a falta",
"Súmula 403, STF",
1.5
]
],
"DISCE-A018": [
[
"i",
"Regra: só o contratado responde pelos encargos; exceção no § 2º",
"Lei 14.133/2021, art. 121",
1.0
],
[
"a",
"Sim, subsidiariamente: contrato com dedicação exclusiva e falha na fiscalização",
"Lei 14.133/2021, art. 121, § 2º",
3.0
],
[
"b",
"O ônus é de quem alega; notificação formal seguida de inércia prova a negligência",
"STF, Tema 1118",
3.0
],
[
"c",
"Encargos previdenciários: responsabilidade solidária",
"Lei 14.133/2021, art. 121, § 2º",
3.0
]
],
"DISCE-A019": [
[
"i",
"Há duas garantias provisórias: a do acidentado e a da gestante",
"CLT; ADCT; Lei 8.213/1991",
1.0
],
[
"a",
"Sim: 12 meses após o fim do auxílio (de 10/03/2025 a 10/03/2026)",
"Lei 8.213/1991, art. 118",
1.5
],
[
"a",
"Requisitos presentes: afastamento por mais de 15 dias e auxílio por acidente de trabalho",
"Súmula 378, II, TST",
1.5
],
[
"b",
"Não: basta a gravidez ser anterior à dispensa, mesmo sem o empregador saber",
"ADCT, art. 10, II, b; Súmula 244, I, TST",
3.0
],
[
"c",
"Sim: ação ajuizada durante as garantias leva à reintegração",
"Súmula 244, II, TST",
3.0
]
],
"DISCE-A020": [
[
"i",
"Duração do trabalho: compensação, sobreaviso e tempo à disposição",
"CLT, arts. 4º, 59 e 244",
1.0
],
[
"a",
"Não: banco de horas por acordo individual só compensa em até 6 meses; até 1 ano exige negociação coletiva",
"CLT, art. 59, §§ 2º e 5º",
3.0
],
[
"b",
"Sim: é sobreaviso, com as horas pagas a 1/3 do salário",
"Súmula 428, II, TST; CLT, art. 244, § 2º",
3.0
],
[
"c",
"Não: troca de uniforme sem obrigação de fazê-la na empresa não é tempo à disposição",
"CLT, art. 4º, § 2º, VIII",
3.0
]
],
"DISCE-A021": [
[
"i",
"Acidente com culpa do empregador gera o dever de indenizar",
"CF, art. 7º, XXVIII",
1.0
],
[
"a",
"Sim: o seguro do INSS não exclui a indenização quando há dolo ou culpa",
"CF, art. 7º, XXVIII",
3.0
],
[
"b",
"Sim: danos extrapatrimonial e material podem ser pedidos pelo mesmo fato",
"CLT, art. 223-F",
3.0
],
[
"c",
"Não: os valores da CLT são parâmetros orientativos; o juiz pode fixar acima",
"STF, ADI 6050; CLT, art. 223-G",
3.0
]
],
"DISCE-A022": [
[
"i",
"O acordo homologado vale como decisão irrecorrível",
"CLT, art. 831, parágrafo único",
1.0
],
[
"a",
"Não cabe recurso das partes contra o termo de conciliação (só a Previdência pode recorrer)",
"CLT, art. 831, parágrafo único",
3.0
],
[
"b",
"O meio é a ação rescisória",
"Súmula 259, TST; CLT, art. 836",
3.0
],
[
"c",
"Sim: depósito prévio de 20% do valor da causa, dispensado se Ana provar miserabilidade",
"CLT, art. 836",
3.0
]
],
"DISCE-A023": [
[
"i",
"Prescrição: 5 anos, limitada a 2 anos após o fim do contrato",
"CF, art. 7º, XXIX; CLT, art. 11",
1.0
],
[
"a",
"Sim: fim em 15/01/2024 + 2 anos = 15/01/2026; ação em 20/12/2025, dentro do prazo",
"CF, art. 7º, XXIX",
3.0
],
[
"b",
"Os 5 anos contam do ajuizamento: créditos desde 20/12/2020",
"Súmula 308, I, TST",
1.5
],
[
"b",
"O FGTS também tem prescrição quinquenal: desde 20/12/2020",
"STF, ARE 709.212; Súmula 362, I, TST",
1.5
],
[
"c",
"Sim: prescrição intercorrente de 2 anos, contada do descumprimento da ordem, e pode ser declarada de ofício",
"CLT, art. 11-A, §§ 1º e 2º",
3.0
]
],
"DISCE-A024": [
[
"i",
"Defesa do executado: embargos à execução; recurso na execução: agravo de petição",
"CLT, arts. 884 e 897",
1.0
],
[
"a",
"Não: prazo de 5 dias úteis (de 08/05 a 14/05/2025); embargos em 16/05, fora do prazo",
"CLT, arts. 884 e 775",
3.0
],
[
"b",
"Agravo de petição, em 8 dias",
"CLT, art. 897, a",
3.0
],
[
"c",
"Não: o agravo precisa delimitar as matérias e os valores impugnados",
"CLT, art. 897, § 1º",
3.0
]
],
"DISCE-A025": [
[
"i",
"Igual trabalho, ao mesmo empregador e no mesmo estabelecimento, gera igual salário",
"CLT, art. 461",
1.0
],
[
"a",
"Sim: menos de 4 anos na empresa e menos de 2 anos na função, sem quadro de carreira",
"CLT, art. 461, §§ 1º e 2º",
3.0
],
[
"b",
"Não: o paradigma remoto (não contemporâneo) não pode ser usado",
"CLT, art. 461, § 5º",
3.0
],
[
"c",
"Discriminação: danos morais e multa de 10 vezes o novo salário",
"CLT, art. 461, §§ 6º e 7º",
3.0
]
],
"DISCE-A026": [
[
"i",
"Rescisão indireta: falta grave do empregador",
"CLT, art. 483",
1.0
],
[
"a",
"Sim: não depositar FGTS e atrasar salário é descumprir o contrato",
"CLT, art. 483, d; Tema 70, TST",
3.0
],
[
"b",
"Não: a falta de FGTS dispensa a imediatidade",
"Tema 70, TST",
3.0
],
[
"c",
"Sim: na hipótese da letra d, pode continuar trabalhando até a decisão",
"CLT, art. 483, § 3º",
3.0
]
],
"DISCE-A027": [
[
"i",
"Mudança na propriedade da empresa não afeta os contratos de trabalho",
"CLT, arts. 10 e 448",
1.0
],
[
"a",
"Sim: o sucessor responde, inclusive por dívidas antigas; a cláusula vale só entre as empresas",
"CLT, art. 448-A",
3.0
],
[
"b",
"Não: a sucedida só responde, solidariamente, se houver fraude",
"CLT, art. 448-A, parágrafo único",
3.0
],
[
"c",
"Não: a mera identidade de sócios não forma grupo econômico",
"CLT, art. 2º, § 3º",
3.0
]
],
"DISCE-A028": [
[
"i",
"O teletrabalho deve constar expressamente do contrato",
"CLT, art. 75-C",
1.0
],
[
"a",
"Irregular: passar do presencial para o teletrabalho exige mútuo acordo e aditivo",
"CLT, art. 75-C, § 1º",
3.0
],
[
"b",
"Não: no teletrabalho por produção não se aplica o capítulo da jornada",
"CLT, art. 75-B, §§ 2º e 3º",
3.0
],
[
"c",
"O contrato escrito decide as despesas; sem ele, o custo é do empregador; o reembolso não é salário",
"CLT, arts. 75-D e 2º",
3.0
]
],
"DISCE-A029": [
[
"i",
"O acordo coletivo prevalece sobre a lei nos temas do art. 611-A",
"CLT, art. 611-A",
1.0
],
[
"a",
"Válida: intervalo reduzido, com mínimo de 30 minutos para jornada acima de 6 horas",
"CLT, art. 611-A, III",
3.0
],
[
"b",
"Inválida: reduzir o adicional mínimo de 50% é objeto ilícito",
"CLT, art. 611-B, X",
3.0
],
[
"c",
"Não: a falta de contrapartida não anula o acordo; só cai a cláusula ilícita",
"CLT, art. 611-A, § 2º",
3.0
]
],
"DISCE-A030": [
[
"i",
"Assistência médica e hospitalar é serviço essencial",
"Lei 7.783/1989, art. 10, II",
1.0
],
[
"a",
"Não: em serviço essencial o aviso é de 72 horas, aos empregadores e aos usuários",
"Lei 7.783/1989, art. 13",
3.0
],
[
"b",
"Não: devem manter os serviços indispensáveis; descumprir é abuso do direito de greve",
"Lei 7.783/1989, arts. 11 e 14",
3.0
],
[
"c",
"Em regra, não: a greve suspende o contrato; pagamento só por acordo ou decisão judicial",
"Lei 7.783/1989, art. 7º",
3.0
]
],
"DISCE-A031": [
[
"i",
"A Lei 8.112 regula a prescrição, o afastamento preventivo e a relação entre as instâncias",
"Lei 8.112/1990",
1.0
],
[
"a",
"Não prescreveu: demissão prescreve em 5 anos, contados do conhecimento; a abertura do PAD interrompe",
"Lei 8.112/1990, art. 142, I e §§ 1º e 3º",
3.0
],
[
"b",
"Irregular: afastamento de até 60 dias, prorrogável, sem prejuízo da remuneração",
"Lei 8.112/1990, art. 147",
3.0
],
[
"c",
"Não: as instâncias são independentes; a absolvição penal só afasta se negar o fato ou a autoria",
"Lei 8.112/1990, arts. 125 e 126",
3.0
]
],
"DISCE-A032": [
[
"i",
"Trabalho análogo ao de escravo viola a dignidade, com efeitos penais, trabalhistas e constitucionais",
"Código Penal, art. 149; CF, art. 243",
1.0
],
[
"a",
"Sim: jornada exaustiva, condições degradantes, dívida e documentos retidos",
"Código Penal, art. 149",
3.0
],
[
"b",
"Sim: o trabalhador resgatado recebe 6 parcelas de seguro-desemprego de 1 salário mínimo",
"Lei 7.998/1990, art. 2º-C (redação da Lei 15.455/2026)",
3.0
],
[
"c",
"Expropriação sem indenização, destinada à reforma agrária e à habitação popular",
"CF, art. 243",
3.0
]
],
"DISCE-A033": [
[
"i",
"A competência da Justiça do Trabalho é ampla, não só empregado contra empregador",
"CF, art. 114",
1.0
],
[
"a",
"Sim: dano moral decorrente da relação de trabalho",
"CF, art. 114, VI",
3.0
],
[
"b",
"Sim: penalidade imposta pela fiscalização do trabalho",
"CF, art. 114, VII",
3.0
],
[
"c",
"Sim: disputa sobre representação sindical entre sindicatos",
"CF, art. 114, III",
3.0
]
],
"DISCE-A034": [
[
"i",
"Cada decisão tem o seu recurso e os seus pressupostos",
"CLT, arts. 893 a 896-A",
1.0
],
[
"a",
"Não: a interlocutória só é revista no recurso contra a decisão definitiva",
"CLT, art. 893, § 1º",
3.0
],
[
"b",
"Recurso ordinário, em 8 dias",
"CLT, art. 895, I",
3.0
],
[
"c",
"Recurso de revista, indicando o trecho do prequestionamento e demonstrando a transcendência",
"CLT, art. 896, c e § 1º-A, I; art. 896-A",
3.0
]
],
"DISCE-A035": [
[
"i",
"A CLT admite regimes especiais: 12x36 e trabalho intermitente",
"CLT, arts. 59-A e 452-A",
1.0
],
[
"a",
"Sim: o acordo individual escrito basta para a 12x36",
"CLT, art. 59-A, caput",
3.0
],
[
"b",
"Não: a remuneração mensal da 12x36 já abrange os feriados",
"CLT, art. 59-A, parágrafo único",
3.0
],
[
"c",
"Irregular: convocação com 3 dias corridos de antecedência; o silêncio é recusa",
"CLT, art. 452-A, §§ 1º a 3º",
3.0
]
],
"DISCE-A036": [
[
"i",
"Justa causa: falta grave do art. 482, com gravidade, proporcionalidade e imediatidade",
"CLT, art. 482",
1.0
],
[
"a",
"Sim: desídia, com punições graduais antes da dispensa",
"CLT, art. 482, e",
3.0
],
[
"b",
"Violação de segredo da empresa",
"CLT, art. 482, g",
3.0
],
[
"c",
"Não: a falta de imediatidade gera perdão tácito",
"Entendimento doutrinário e jurisprudencial",
3.0
]
],
"DISCE-A037": [
[
"i",
"A responsabilidade do Estado é objetiva (risco administrativo)",
"CF, art. 37, § 6º",
1.0
],
[
"a",
"Sim: o Estado responde sem que a vítima precise provar culpa",
"CF, art. 37, § 6º",
3.0
],
[
"b",
"Sim: a culpa concorrente da vítima reduz a indenização",
"Código Civil, art. 945",
3.0
],
[
"c",
"Sim: cabe ação regressiva contra o servidor, porque agiu com culpa",
"CF, art. 37, § 6º; Código Civil, art. 43",
3.0
]
],
"DISCE-A038": [
[
"i",
"O recurso trabalhista tem, em regra, efeito apenas devolutivo",
"CLT, art. 899",
1.0
],
[
"a",
"Sim: cabe execução provisória, porque o recurso não suspende",
"CLT, art. 899",
3.0
],
[
"b",
"Sim: o seguro-garantia judicial garante a execução",
"CLT, art. 882",
3.0
],
[
"c",
"Não: a execução provisória vai só até a penhora; liberar valores, só depois",
"CLT, art. 899",
3.0
]
]
};
