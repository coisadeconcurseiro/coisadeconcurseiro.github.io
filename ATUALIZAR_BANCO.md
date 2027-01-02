# Como atualizar o banco de questões sem perder o progresso dos usuários

## Como o progresso fica guardado

Todo o progresso dos usuários fica preso ao **código fixo** de cada questão, como `DTRAB-001` ou `DCONST-165`. Isso vale para as respostas, o Raio-X, os pontos do ranking, os cadernos e os simulados. O código é formado pela sigla da matéria e por um número sequencial:

| Matéria | Sigla | Códigos hoje |
|---|---|---|
| Direito do Trabalho | DTRAB | DTRAB-001 a DTRAB-486 (volumes 1 e 2) |
| Direito Processual do Trabalho | PTRAB | PTRAB-001 a PTRAB-145 |
| Direito Civil | DCIV | DCIV-001 a DCIV-120 |
| Direito Processual Civil | PCIV | PCIV-001 a PCIV-280 |
| Direito Administrativo | DADM | DADM-001 a DADM-200 |
| Direito Constitucional | DCONST | DCONST-001 a DCONST-165 |
| Noções de Administração Pública (só Técnico – Área Administrativa) | ADMPUB | ADMPUB-001 a ADMPUB-145 |
| Noções de Legislação (volumes 1 a 3) | NLEG | NLEG-001 a NLEG-305 |
| Noções de Direitos Humanos | DHUM | DHUM-001 a DHUM-080 |
| Noções sobre Direitos das Pessoas com Deficiência | DPCD | DPCD-001 a DPCD-110 |
| Língua Portuguesa (inéditas, padrão FCC) | LPORT | LPORT-001 a LPORT-100 |
| Matemática e Raciocínio Lógico (inéditas, padrão FCC) | MATRL | MATRL-001 a MATRL-060 |
| Noções de Informática (inéditas, padrão FCC) | INFO | INFO-001 a INFO-060 |
| Direito Previdenciário (02/01/2027, questões reais FCC) | DPREV | DPREV-001 a DPREV-014 |

**Regra de ouro:** um código, depois de publicado, **nunca muda de questão e nunca é reaproveitado**. Questões novas recebem sempre o próximo número livre da matéria. Por exemplo, a próxima questão de Direito Civil será a `DCIV-121`, mesmo que no caderno em PDF ela apareça no meio do tópico 3.

Todas as questões ficam num único arquivo: **`dados/questoes.js`**. Os textos de apoio de Português ficam no mesmo arquivo, em `textos` (cada questão aponta o seu texto pelo campo `tx`); a ferramenta os mantém como estão. As regras do Firestore e os dados dos usuários **não precisam mudar** quando você acrescenta questões.

## Opção 1 (mais simples): pedir ao Claude

No projeto "Estudo Reverso TRT-8 2026":

1. Gere o caderno comentado novo ou ampliado, no mesmo padrão dos atuais.
2. Anexe o caderno em PDF **e** o arquivo `dados/questoes.js` que está publicado hoje no GitHub.
3. Peça: *"Atualize o banco de questões do site com este caderno, mantendo os códigos das questões que já existem, e me mostre o relatório."*
4. Envie o `questoes.js` novo para a pasta `dados` do GitHub, substituindo o antigo (Add file › Upload files › Commit changes).

## Opção 2: rodar a ferramenta você mesma

A pasta `ferramentas` tem o programa **`atualizar_banco.py`**. Ele:

- lê os cadernos em PDF, no mesmo padrão dos atuais;
- reconhece as questões que **já existem**, comparando o enunciado com as alternativas, e **mantém o código delas**, mesmo que tenham mudado de posição ou de tópico;
- dá o próximo código livre para cada questão **nova**;
- atualiza o gabarito e os comentários das questões existentes quando você corrigir alguma coisa no caderno, desde que o enunciado e as alternativas continuem iguais;
- **mantém** as questões antigas que não estiverem no PDF novo. Para apagá-las, use a opção `--remover-ausentes`.

Passo a passo (precisa do Python 3 instalado):

```bash
pip install pymupdf
python3 ferramentas/atualizar_banco.py --banco dados/questoes.js caminho/do/Caderno_Civil_novo.pdf
```

O programa mostra um relatório parecido com este:

```
Direito Civil: 130 no PDF · 120 mantidas com o mesmo código · 10 novas · 0 removidas · 0 antigas fora deste PDF (mantidas)
Total no banco: 1125 questões.
```

Depois, envie o `dados/questoes.js` atualizado para o GitHub.

## Casos especiais

- **Corrigir só um gabarito ou um comentário:** se o enunciado e as alternativas continuarem iguais, a questão mantém o código. As estatísticas antigas continuam valendo como foram registradas.
- **Mudar o enunciado ou alguma alternativa de uma questão:** a ferramenta vai tratar a versão nova como **outra questão**, com código novo. A antiga continua no banco, a menos que você use `--remover-ausentes`. Se quiser que o código antigo seja mantido mesmo assim, peça ao Claude para fazer a troca manualmente.
- **Remover questões:** os cadernos que as continham passam a ignorá-las, com um aviso na tela do caderno. Os pontos de ranking já conquistados não são retirados.
- **Noções de Administração Pública (ADMPUB, 02/11/2026):** matéria só do Técnico – Área Administrativa. Os tópicos do Técnico nas outras matérias ficam na constante `TECNICO_TOPICOS` de `js/app.js`, e a composição dos dois simulados fica em `SIMULADOS`.
- **NLEG, DHUM e DPCD (15/11/2026):** matérias de Conhecimentos Gerais, com o mesmo programa para o Analista – Área Judiciária e o Técnico – Área Administrativa (entram nos dois cargos do filtro; em `TECNICO_TOPICOS` estão como `null`). Não entram nos simulados de 40 questões, que seguem a prova de Conhecimentos Específicos.
- **Matéria com vários volumes** (Noções de Legislação tem 3): a ferramenta junta os tópicos de todos os volumes pelo número do tópico. Dá para importar um volume só, sem apagar os tópicos dos outros. As questões novas recebem os códigos na ordem tópico › posição no caderno.
- **Uma matéria nova** (por exemplo, Língua Portuguesa): exige uma pequena mudança no código do site e nas regras do Firestore, porque a sigla nova precisa ser acrescentada. Peça ao Claude: *"Inclua a matéria X no site de questões"*. Depois, envie os arquivos alterados e publique as regras novas (Etapa 4 do guia).
- **Composição dos simulados** (Analista 10/10/5/5/5/5; Técnico 10 DT, 10 PT, 10 ADMPUB, 5 Const., 5 Adm.): fica na constante `SIMULADOS` do arquivo `js/app.js`.

## O que nunca fazer

- Não renumere as questões e não edite os códigos à mão.
- Não apague o arquivo `questoes.js` antigo antes de ter o novo pronto.
- Não troque a sigla de uma matéria (`DCIV`, `PCIV`…).

## Direito do Trabalho: volumes 1 e 2 (02/11/2026)

- **DTRAB-001 a DTRAB-205:** volume 1. A DTRAB-105 foi anulada e saiu do caderno refeito em 26/10/2026, mas continua no banco, marcada como anulada no painel.
- **DTRAB-206:** a questão que substituiu a DTRAB-105 no volume 1 refeito (TRT-24, 2016, tópico 21).
- **DTRAB-207 a DTRAB-486:** volume 2 (280 questões).
- Desde 02/11/2026, o banco é ordenado por matéria › tópico › código. Por isso as questões novas aparecem junto das antigas do mesmo tópico.

## Questão repetida entre matérias

Hoje, uma questão aparece em dois cadernos: **DCIV-016** (Direito Civil) e **DADM-184** (Direito Administrativo), da prova da ALERR 2026. As duas versões ficam no banco, uma em cada matéria, como nos cadernos.

## Direito do Trabalho, Processo do Trabalho e Direito Constitucional: aula de cada questão (26 a 28/12/2026)

- As questões de Direito do Trabalho, Processo do Trabalho e Direito Constitucional não usam mais a aula do tópico. Cada questão tem a sua aula (ou duas) em `AULAS_Q`, no fim de `dados/aulas.js`, pelo código da aula (ex.: `'DTRAB-001': ['DTRAB-A002']`). A aula pode ser de outra dessas três matérias (ex.: `'DCONST-026': ['DTRAB-A004']`); o site mostra o nome da matéria.
- Questão nova de uma dessas três matérias: acrescente a linha dela em `AULAS_Q` e troque o `?v=` de `dados/aulas.js` no `index.html`. Sem a linha, a questão aparece sem botão de aula.
- Desde 01/01/2027, Direito Administrativo (DADM) segue a mesma regra, com as 96 aulas do curso novo. Em 02/01/2027, a DADM-122 também ganhou aula.
- Desde 01/01/2027, Administração Pública (ADMPUB, 51 aulas) e Direito Previdenciário (DPREV, 49 aulas) também aparecem em Cursos por matéria (antes, Videoaulas), com o curso novo. Desde 02/01/2027, as questões de Previdenciário também têm linha em `AULAS_Q` (só a DPREV-012 fica sem aula). Desde 02/01/2027, Língua Portuguesa (LPORT, 69 aulas) também aparece, e as 143 questões (LPORT-001 a 143) estão ligadas em `AULAS_Q`. Questão nova de Português: acrescentar a linha dela.
- Desde 29/12/2026, Direitos Humanos (DHUM) e Pessoa com Deficiência (DPCD) seguem a mesma regra. Em Administração Pública (ADMPUB) e Noções de Legislação (NLEG), a questão com linha em `AULAS_Q` usa essa aula; sem linha, vale a do tópico, se houver (NLEG-021 a 040, Código de Ética do TRT-8; NLEG-041 a 145, Regimento Interno do TRT-8).
- Desde 02/01/2027, `AULAS_Q` tem 1.909 questões. Em Noções de Informática (INFO), 67 questões têm linha e abrem a aula do curso novo; as outras ficam sem aula, e a matéria só entra em Cursos por matéria quando o curso estiver completo. O botão "Treinar" conta também as questões de outra matéria ligadas à aula, nos cursos e em Cursos por matéria.
- As outras matérias continuam por tópico (`AULAS`).

## Texto da lei no comentário (02/01/2027)

- Os textos oficiais ficam só em `dados/base-legal.js`, uma vez por dispositivo. Nenhuma palavra deles pode ser mudada. Várias questões usam o mesmo texto.
- Na questão (`dados/questoes.js`): `b` tem cinco listas, com as chaves dos textos de cada alternativa (A a E); `bi` tem uma lista por item (I, II...). Questão sem `b` continua como antes, sem setinha.
- O nome da setinha sai do `tipo`: `lei`, `sumula`, `tese` ("Ver a decisão do STF" se o título começa com STF; senão, "Ver a decisão"), `tese_tst` ("Ver a tese do TST") ou `doutrina`. Título que começa com "OJ": "Ver o texto da OJ". Com setinha, o nome da lei não aparece em cima do comentário. Texto sem `fonte` fica sem o link "Conferir na fonte".
- **Regra do José (02/01/2027): o link "Conferir na fonte" só entra quando abre uma página.** Endereço de arquivo PDF não entra: fica o texto na setinha e sai o link. A ferramenta tira sozinha e avisa.
- **Para juntar um lote:** `node ferramentas/juntar_base_legal.js caminho/do/lote.txt`. A ferramenta confere códigos livres, gabarito, aulas e textos repetidos, e não grava nada se houver erro. Ela muda `base-legal.js`, `questoes.js` e `aulas.js`: trocar o `?v=` dos três no `index.html`.
- Na impressão dos cadernos sai o comentário, sem o texto oficial.
- Códigos usados até aqui: DTRAB até 529, DCONST até 263 e PTRAB até 219. Antes de dar um código novo, conferir sempre no próprio banco.

## Acessibilidade das questões (02/01/2027)

- **"Ouvir a questão":** `js/leitura.js`. Usa a voz do próprio aparelho, sem serviço pago. `paraFala` escreve por extenso artigos, parágrafos, incisos, siglas, leis e valores. Sigla nova que a voz lê mal: acrescentar em `EXTENSO` (por extenso) ou em `SOLETRA` (letra por letra). Mudou o arquivo: trocar o `?v=` no `import` do `js/app.js`.
- **Leitor de tela e teclado:** todo botão novo nas questões precisa de nome em texto (ou `aria-label`), funcionar com Tab, Enter e espaço, e ter os desenhos e setas com `aria-hidden`. Mudança que só se vê na tela precisa de um `anunciar(...)`.
- Atalhos no treino: A a E marcam, Enter responde ou passa para a próxima, setas trocam de questão. Enter em cima de um botão vale para o botão.

## Faixa de botões (Questões, Ranking e Raio-X)

- Lista única em `dados/faixa.js`: nome, link, ordem, data para sair, troca com data e marcação de novidade. Mudou ali, muda nas três páginas. Trocar o `?v=` de `dados/faixa.js` no `index.html`.
- **Regra do José (02/01/2027): todo botão novo que entrar na faixa já entra marcado como novidade, brilhando até o primeiro clique, a não ser que ele diga o contrário.** É automático: botão sem o campo `novo` brilha; só não brilha com `novo: false`.
- O `id` de um botão nunca muda nem se repete: é por ele que o aparelho lembra quem já clicou. Botão novo, `id` novo.
- Datas valem a partir da 0h de Brasília. Já programado: em 18/01/2027 sai o vídeo do Regimento do TRT 8 e a Reta Final passa a ser só a do TRT 4; em 01/02/2027 saem os outros 3 vídeos e a Reta Final. As capas do quadro "Revisões em 1 vídeo" (`dados/videos.js`) saem nos mesmos dias; em 01/02/2027 o quadro some inteiro.
- Nenhum link de apostila, resumo ou material à venda na faixa.

## Nome da página

- A página `#/aulas` se chama "Cursos por matéria" desde 02/01/2027 (antes, "Videoaulas"). O endereço não muda. As novidades antigas ficam com o nome antigo.

## Painel do administrador: janelinhas do alto (02/01/2027)

Cada quadro do painel tem uma janelinha no alto, que leva até ele. Ao criar um quadro novo: pôr `id` e `data-quadro` na `<section>` (`data-quadro="longo"` põe também um "Voltar ao topo" no fim) e acrescentar a janelinha em `telaAdmin`, com `janelaAdm(...)`. Ordem: primeiro o que pede ação, depois os números gerais, depois o resto. Usar só números que o painel já carrega; consulta nova, só com aviso ao José.

O botão "Menu" do celular e a etiqueta "Vista pelo aluno" estão explicados nos comentários do código (`atualizarBotaoMenu` e `mostrarMinhasMsgs`).

## Brilho das novidades e "Instalar o app" (02/01/2027)

- Botão Menu, vídeos da faixa e "Instalar o app" brilham **um de cada vez** (`passoBrilho`, em `js/app.js`). Para outro botão entrar na vez: classe `brilha` e um `data-brilho` só dele.
- "Instalar o app" (menu e alto de Questões) só aparece no navegador do celular ou do tablet, para quem não instalou. Regras em `alunoVeInstalar`. O passo a passo fica sempre em `#/instalar`.

## Modo conferência: só para a conta do Administrador (02/01/2027)

- **Regra do José: toda novidade que some depois do primeiro uso, ou que só aparece em certos aparelhos, entra também no Modo conferência.** Ela continua aparecendo para ele, com a etiqueta "só você vê", e ganha um exemplo no quadro "Conferir novidades" do painel.
- A chave fica no alto do painel, começa ligada e vale para aquele aparelho (`cdc_conferencia`). Quem decide é `conferindo()`, em `js/app.js`: só é verdadeiro na conta do Administrador e com a chave ligada.
- Como incluir uma novidade: (1) onde ela decide se aparece, acrescentar `conferindo() ||`; (2) onde o toque é guardado, com o modo ligado chamar `anotarConf('apelido')` no lugar de gravar a marca do aluno; (3) pôr `soVoce(...)` com a condição em que o aluno não veria mais; (4) acrescentar o exemplo em `telaExemplo` ou `janelasExemplo`.
- Os toques com o modo ligado ficam só em `cdc_conf_toques`. Não gravam as marcas dos alunos no aparelho, não contam instalação e não vão para o Google Analytics. Mudar a chave apaga esses toques.
- O quadro usa as mesmas funções do site, dentro de `comoAluno(situação, tocado, função)`: quando um botão muda no site, o exemplo muda junto. Não faz nenhuma consulta ao banco.
