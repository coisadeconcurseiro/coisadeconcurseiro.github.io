/* "Dúvidas sobre este pacote?" (27/12/2026): perguntas e respostas de cada pacote à venda. Textos do José: não mudar sem ele pedir.
   todos = iguais nos 12 pacotes; grupos = iguais nos pacotes do mesmo tipo; pacotes = só daquele pacote (o nome é o id do pacote em js/app.js).
   Cada pergunta é uma lista: [pergunta, linha da resposta, outra linha...]. zap = mensagem que já vai escrita no WhatsApp.
   Mudou número, matéria ou data de um pacote na página? Mude aqui também. */
window.DUVIDAS_PACOTES = {
  todos: [
    ["Como recebo?", "Pela Kiwify, com o e-mail da compra. É material digital, em PDF. Nada é enviado pelo correio."],
    ["Posso imprimir?", "Sim, para uso próprio. É proibido revender ou compartilhar."]
  ],
  grupos: {
    resumos: [
      ["Para que serve?", "Para revisão rápida, até na véspera da prova: frases curtas, números, tabelas e palavras-chave. Não substitui a teoria completa."],
      ["Tem questões?", "Não. São só resumos."]
    ],
    apostilas: [
      ["Como é cada matéria?", "São 4 volumes em PDF:", "Volume 1: a teoria explicada passo a passo.", "Volume 2: reta final, com os temas principais e os erros mais comuns.", "Volume 3: revisão rápida, para imprimir.", "Volume 4: questões inéditas, com gabarito e comentário de cada alternativa."],
      ["Está de acordo com o edital?", "O conteúdo foi organizado pelo edital do TRT 23. A data de atualização está na capa de cada PDF."],
      ["Tem material para a prova discursiva?", "Não. As apostilas são para a prova objetiva."]
    ],
    questoes: [
      ["Como funciona?", "Primeiro você resolve e marca na folha de respostas. Depois, confere o gabarito e lê o comentário de cada alternativa."],
      ["As questões são de provas anteriores?", "Não. São inéditas, elaboradas pelo Coisa de Concurseiro."],
      ["Tem teoria?", "Não. São só questões comentadas. Quem compra o Pacote Completo já recebe essas mesmas questões no Volume 4."]
    ]
  },
  pacotes: {
    r8_t: { g: 'resumos', zap: "Olá! Vi as informações dos Resumos TRT 8 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "406 resumos, um por página, em 8 PDFs: Constitucional, Administrativo, Administração Pública, Trabalho, Processo do Trabalho, Noções de Legislação, Direitos Humanos e Pessoas com Deficiência."],
      ["O que não está incluído?", "Língua Portuguesa, Matemática, Raciocínio Lógico e Informática."],
      ["Está atualizado?", "Segue a legislação até 02/10/2026, data do edital. O que mudou depois aparece no quadro \"Mudou depois do edital\"."]
    ] },
    r8_a: { g: 'resumos', zap: "Olá! Vi as informações dos Resumos TRT 8 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "789 resumos, um por página, em 9 PDFs: Constitucional, Administrativo, Trabalho, Processo do Trabalho, Civil, Processo Civil, Noções de Legislação, Direitos Humanos e Pessoas com Deficiência."],
      ["O que não está incluído?", "Língua Portuguesa, Matemática, Raciocínio Lógico e Informática. Em Direito Civil, ficam fora títulos de crédito, preferências creditórias, alimentos, tutela e curatela."],
      ["Está atualizado?", "Segue a legislação até 02/10/2026, data do edital. O que mudou depois aparece no quadro \"Mudou depois do edital\"."]
    ] },
    r4_t: { g: 'resumos', zap: "Olá! Vi as informações dos Resumos TRT 4 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "421 resumos, um por página, em 7 PDFs: Constitucional, Administrativo, Administração Pública, Trabalho, Processo do Trabalho, Noções de Legislação e Direitos Humanos."],
      ["O que não está incluído?", "Língua Portuguesa, Matemática, Raciocínio Lógico e Informática."],
      ["Está atualizado?", "Segue a legislação até 22/10/2026, data do edital. O que mudou depois aparece no quadro \"Mudou depois do edital\"."]
    ] },
    r4_a: { g: 'resumos', zap: "Olá! Vi as informações dos Resumos TRT 4 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "789 resumos, um por página, em 8 PDFs: Constitucional, Administrativo, Trabalho, Processo do Trabalho, Civil, Processo Civil, Noções de Legislação e Direitos Humanos."],
      ["O que não está incluído?", "Língua Portuguesa, Matemática, Raciocínio Lógico e Informática. Em Direito Civil, ficam fora títulos de crédito, preferências creditórias, alimentos, tutela e curatela."],
      ["Está atualizado?", "Segue a legislação até 22/10/2026, data do edital. O que mudou depois aparece no quadro \"Mudou depois do edital\"."]
    ] },
    completo: { g: 'apostilas', zap: "Olá! Vi as informações do Pacote Completo TRT 23 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "12 matérias, com 4 volumes cada e mais de 3.400 questões comentadas. Reúne os Conhecimentos Básicos e os Específicos."]
    ] },
    basicos: { g: 'apostilas', zap: "Olá! Vi as informações dos Conhecimentos Básicos TRT 23 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "7 matérias, com 4 volumes cada e mais de 1.400 questões comentadas: Noções de Legislação, Gestão de Pessoas, Língua Portuguesa, Raciocínio Lógico, Informática, Direitos Humanos e Direitos das Pessoas com Deficiência."]
    ] },
    especificos: { g: 'apostilas', zap: "Olá! Vi as informações dos Conhecimentos Específicos TRT 23 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "5 matérias, com 4 volumes cada e mais de 2.000 questões comentadas: Direito do Trabalho, Processo do Trabalho, Direito Administrativo, Direito Constitucional e Administração Pública."]
    ] },
    a_completo: { g: 'apostilas', zap: "Olá! Vi as informações do Pacote Completo TRT 23 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "14 matérias, com 4 volumes cada e mais de 5.600 questões comentadas. Reúne os Conhecimentos Básicos e os Específicos."]
    ] },
    a_basicos: { g: 'apostilas', zap: "Olá! Vi as informações dos Conhecimentos Básicos TRT 23 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "7 matérias, com 4 volumes cada e mais de 1.400 questões comentadas: Noções de Legislação, Gestão de Pessoas, Língua Portuguesa, Raciocínio Lógico, Informática, Direitos Humanos e Direitos das Pessoas com Deficiência."]
    ] },
    a_especificos: { g: 'apostilas', zap: "Olá! Vi as informações dos Conhecimentos Específicos TRT 23 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "7 matérias, com 4 volumes cada e mais de 4.200 questões comentadas: Direito do Trabalho, Processo do Trabalho, Direito Administrativo, Direito Constitucional, Direito Civil, Processo Civil e Direito Previdenciário."]
    ] },
    questoes: { g: 'questoes', zap: "Olá! Vi as informações do Pacote de Questões TRT 23 - Técnico. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "12 cadernos em PDF, um por matéria, com mais de 3.400 questões comentadas."]
    ] },
    a_questoes: { g: 'questoes', zap: "Olá! Vi as informações do Pacote de Questões TRT 23 - Analista. Minha dúvida é: ", p: [
      ["O que vem no pacote?", "14 cadernos em PDF, um por matéria, com mais de 5.600 questões comentadas."]
    ] }
  }
};
