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
