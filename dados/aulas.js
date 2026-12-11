/*
  Aulas completas do canal, por tópico do edital.

  A chave é MATÉRIA:TÓPICO (o mesmo número do filtro "Assunto"), por exemplo
  'DTRAB:29' = Direito do Trabalho, tópico 29 (greve). Cada tópico tem uma ou
  mais aulas: [código do vídeo no YouTube, título que aparece no botão,
  código do PDF de revisão no Google Drive (opcional)].
  Todas as questões do tópico mostram essas aulas depois de respondidas.

  Fica separado de questoes.js de propósito: a ferramenta atualizar_banco.py
  regera questoes.js, e assim as aulas não se perdem.
*/
window.AULAS = {
  'DTRAB:1': [['Uhe3jVSDLkU', "Aula 01: Princípios e Fontes", '11rQtzyC7wKKgBg4xGArBgVkPaWGUFilm']],
  'DTRAB:2': [['U1xFNxv_tpE', "Aula 02: Direitos Constitucionais (Art. 7º)", '1QVoE8VffuESkP8_kP8aBXif8rUp9gTHA']],
  'DTRAB:3': [['2i8m7A0qDlw', "Aula 03: Relação de Trabalho e Emprego", '1A-Ehj5I0bIqaGmTCKOoGVmCr5cfGtNuk'], ['MMiQIIQ1Ias', "Aula 04: Relações de Trabalho Lato Sensu", '1CRDf3wI7VM-Grb1QBqowuiU16eFze5WT']],
  'DTRAB:4': [['x1rQa672KLc', "Aula 10: Trabalho Intermitente", '19Gbe8KZu8ahQK27_h8SI0XtIZg0UDOhi']],
  'DTRAB:5': [['8Pao-8ZJV5U', "Aula 05: Espécies de Empregado", '1c7v_tGWMrKcqChKfrlmudFV0e1MyEHKF'], ['nv-i-yVGtO4', "Aula 06: Empregador e Poderes", '1mo3PRATOhVClo2AMJLzHKJRigvIfdTr4']],
  'DTRAB:6': [['PNpjJ9Dfbzc', "Aula 07: Grupo Econômico", '1pqxcNzT4IN3wgIJRPCOocgQoDKohfwJv'], ['RBZI4OF7jfE', "Aula 08: Sucessão e Responsabilidades", '1LQD2R6pfnD9fUMqFTXAIg7TILTO4jQvK']],
  'DTRAB:7': [['_zM4HNU5JYM', "Aula 09: Contrato e Contratos a Prazo", '1xhQ66ZiWDTaWkBvsq6fdIV0jePBzgPCz'], ['MmARdsxjF78', "Aula 14: Readmissão, CTPS e Administração Pública", '1DcuCAp96MapH7d7Orx2gD5dLTXMpy3UQ']],
  'DTRAB:8': [['zVig2WOqLh4', "Aula 12: Alteração do Contrato e Jus Variandi", '1vCHXjcTZzpqup33W4lyxi6eR_zjvp0gQ']],
  'DTRAB:9': [['7hROUN14LcM', "Aula 13: Suspensão e Interrupção", '1Fuv5ZZaqjLHTECKj2v70m_5BAykBwXUj']],
  'DTRAB:10': [['ktVoQaIL6YE', "Aula 15: Extinção I – Dispensa, Demissão e Justa Causa", '1cztVy5n-xhRFjX5m2AyrevgrQt_xgKiV'], ['I-T42u4F1yY', "Aula 16: Extinção II – Rescisão Indireta, Culpa Recíproca e Acordo", '1rBJ2ZMBEhoQNfU-fe-pzP90yUGN4TnoV'], ['HqBSUbLNhJY', "Aula 19: Procedimentos Rescisórios", '12zHe5D3F0wiaPguL71VT9B9H9X-Cvuvp']],
  'DTRAB:11': [['j-1U2h9JVMs', "Aula 17: Aviso Prévio", '1kU8FR3dPUxyDH57i3hIxRzHu6-FGaPs3']],
  'DTRAB:12': [['XjX28HaE3ZI', "Aula 18: Estabilidades e Garantias", '16WP05zT7GkFGhjiYFngTnlBqqPi6TzCT']],
  'DTRAB:13': [['wht4XBr2McQ', "Aula 20: Duração I – Jornada e Jornadas Especiais", '1jh4Nf0_r-AZumT7coSnvv4aXWxOJxg0H'], ['w0Qlx1I9pv8', "Aula 21: Duração II – Horas Extras e Compensação", '1zkrLPoUOcRC9iUMfTcArtEfWbtvoeJgP'], ['6KF1NCypUqk', "Aula 22: Duração III – Noturno, Interjornada e Repouso", '1tnNmNs64fA8Q69ThYKQzINMhk5HEJ5zJ'], ['zAtVVSvlKhw', "Aula 23: Duração IV – Intervalo Intrajornada", '1uXy6f0M-Th0zGEoPuiQ4RiTn3oN83Q5f']],
  'DTRAB:14': [['4h9C6c5qSz4', "Aula 26: Salário III – Pagamento, Proteção e 13º", '1a96N421SfNuE4j3Q9lFxPg8ZrDro6dR_']],
  'DTRAB:15': [['IV1NAZUDupw', "Aula 28: Férias I – Aquisição, Perda e Concessão", '1xFFzJR2ATu0AYBrAlIUtcBbo-Zdu1NX_'], ['92zzNuSHrYc', "Aula 29: Férias II – Remuneração, Dobra e Abono", '1yJGlOwFB55NtTDz4vXYUIVMN4JRUz17q']],
  'DTRAB:16': [['RsnpcHgQ0rY', "Aula 24: Salário I – Parcelas Salariais", '1D-0QJ3klFQK3u0685YREw-r1wE_ismVy'], ['S3paIYnL5Go', "Aula 25: Salário II – Utilidades e Não Salariais", '1mZAavYvijQ-tHvWyHYPdoxh4irJ_ujc0'], ['4h9C6c5qSz4', "Aula 26: Salário III – Pagamento, Proteção e 13º", '1a96N421SfNuE4j3Q9lFxPg8ZrDro6dR_']],
  'DTRAB:17': [['ywxF7shyoAQ', "Aula 27: Equiparação e Igualdade Salarial", '1bGeR41tg-KY_F1rCvSeV6_dn7nE3tLQ7']],
  'DTRAB:18': [['ywxF7shyoAQ', "Aula 27: Equiparação e Igualdade Salarial", '1bGeR41tg-KY_F1rCvSeV6_dn7nE3tLQ7']],
  'DTRAB:19': [['V_1yJloTS1Q', "Aula 42: Renúncia, Transação e Arbitragem", '1210v8uVL18sKsux6f6KrtrUGrpwoxyuy']],
  'DTRAB:20': [['nBLY5Uscpn0', "Aula 31: FGTS", '1dWv_9ao9OgYr8APfVHQUxqAk9h9qUwPm']],
  'DTRAB:21': [['z666SEo31u4', "Aula 30: Prescrição e Decadência", '1bFqqa6uGT_wDgDawtomfpTVWGmr5dj6w']],
  'DTRAB:22': [['-5BcmjccCBw', "Aula 32: Segurança – CIPA, Insalubridade e Periculosidade", '1NXuAZ4oeWlUPHGYrZFxT414E2qe_HvTo']],
  'DTRAB:23': [['L22REnGZXEM', "Aula 33: Acidente do Trabalho e Meio Ambiente", '1yy6AfX1EjrQfxxdjwUgUdMjdi9VIqdtm']],
  'DTRAB:24': [['L22REnGZXEM', "Aula 33: Acidente do Trabalho e Meio Ambiente", '1yy6AfX1EjrQfxxdjwUgUdMjdi9VIqdtm']],
  'DTRAB:25': [['s6jaIjqK9rI', "Aula 34: Trabalho do Menor e Aprendizagem", '1VyT3FbagGOAK8oE9l8Pmpq1by5-2U7Qk'], ['mf3ZrmDTtso', "Aula 35: Trabalho da Mulher e Maternidade", '13OW_MMO2zj9oRdvZf2q-gIK3SVQPl0Jx']],
  'DTRAB:26': [['mf3ZrmDTtso', "Aula 35: Trabalho da Mulher e Maternidade", '13OW_MMO2zj9oRdvZf2q-gIK3SVQPl0Jx'], ['XjX28HaE3ZI', "Aula 18: Estabilidades e Garantias", '16WP05zT7GkFGhjiYFngTnlBqqPi6TzCT']],
  'DTRAB:27': [['AxljGHoSxws', "Aula 36: Direito Coletivo I – Organização Sindical", '1Ii3hjCYc-B3-NJbncayAIib59dduMs0k']],
  'DTRAB:28': [['WL5meeMnM0A', "Aula 37: Negociação Coletiva", '1FxflE1MN_c8Ra2PIDXt9V_pwXfUF2ZI0']],
  'DTRAB:29': [['FivOYTJ5KQ4', "Aula 38: Greve e Serviços Essenciais", '1hEB24HRoLeTvQ0zI16yKoN2O5BQipBgv']],
  'DTRAB:30': [['qM-oD-dd-pM', "Aula 41: Comissões de Conciliação Prévia", '1zovG3yy4bjwUeWNYNZGcLwm3BZ2mEL8L']],
  'DTRAB:31': [['V_1yJloTS1Q', "Aula 42: Renúncia, Transação e Arbitragem", '1210v8uVL18sKsux6f6KrtrUGrpwoxyuy']],
  'DTRAB:32': [['vTF1KK6LmbA', "Aula 11: Teletrabalho", '1u0lpY_wicnZDS9AqBIxCAzznZkAOdFcU']],
  'DTRAB:33': [['I9wBFQcmkgg', "Aula 39: Dano Moral e Material", '1e6kVzuIJDoVwwk-IH8T-LH8mYTMtBIuH']],
  'DTRAB:34': [['0cudmt0dtoY', "Aula 40: Trabalho Escravo Contemporâneo", '137MxNRyEc5pgmLOWDf2dPaRsGwKna7ry']],
  'DTRAB:35': [['hKLFqa5gldg', "Aula 44: Trabalho por Plataformas", '1V6zD0WwSTCAdbW8ag_qqw5qYh-zoSMK3']],
  'DTRAB:37': [['ZHEP8y9BcDQ', "Aula 43: Jurisprudência Vinculante", '1XvdOc6ef8Vd5pI-NzSTWZAlDbBKeYK_c']],
  'DTRAB:38': [['ZHEP8y9BcDQ', "Aula 43: Jurisprudência Vinculante", '1XvdOc6ef8Vd5pI-NzSTWZAlDbBKeYK_c']],
  'DTRAB:39': [['ZHEP8y9BcDQ', "Aula 43: Jurisprudência Vinculante", '1XvdOc6ef8Vd5pI-NzSTWZAlDbBKeYK_c']],
  'DTRAB:40': [['ZHEP8y9BcDQ', "Aula 43: Jurisprudência Vinculante", '1XvdOc6ef8Vd5pI-NzSTWZAlDbBKeYK_c']],
  'DTRAB:41': [['ZHEP8y9BcDQ', "Aula 43: Jurisprudência Vinculante", '1XvdOc6ef8Vd5pI-NzSTWZAlDbBKeYK_c']],
};
