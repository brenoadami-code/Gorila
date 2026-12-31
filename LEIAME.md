# GORILA HYBRID v0.3

## Implementado
Treino (93 séries), progressão, descanso, edição, foto do equipamento (você tira ou escolhe), pump por grupo, avaliação final, abdominal/panturrilha, nutrição (simulação, metas, alimentos próprios, histórico), líquidos, cardio, check-in e medidas, gráficos e histórico por sessão, backup/restauração, relatório para o ChatGPT.

## Não implementado
Substituir exercício; orientação técnica; refeições recorrentes e favoritos; dados completos de rótulo (só sódio); fotos corporais; recomendação que cruze recuperação com desempenho; recordes; pausa do cronômetro da sessão; gráficos de cardio e nutrição; sincronização.

## Testes
Passaram em Chromium (440×956) e Node: ver `teste.js`/`teste_navegador.py` e a resposta da entrega.
Só no iPhone: Safari/instalação, offline, atualização do service worker, compartilhar arquivo, câmera, tela bloqueada, pouco espaço.
Não testados: falha real de armazenamento e virada de dia/semana.

## Banco (IndexedDB v2)
`sets` (id data|exercício|série), `log` (refeições, líquidos, cardio, check-in, pump, avaliação), `meta` (sessão, preferências, fotos). A v2 só acrescenta `log`; nada é apagado. Antes de 03/01/2027 usa o banco `gorila-teste`.

## Importar histórico (Dados > Restaurar)
Peça ao ChatGPT um arquivo .json assim, só com dados reais, e importe a partir de 03/01 (antes disso vai para o banco de teste):
`{"formato":"gorila-historico","sets":[{"date":"2026-12-01","ex":"Hack","n":1,"kg":60,"reps":10,"rir":2}]}`
`ex` deve ser o nome exato do exercício no app. Opcionais: `load`, `exec` (boa/regular/ruim), `note`.

## Progressão
Execução ruim reduz um degrau mesmo dentro da faixa. Aumenta só após 2 sessões no topo, com RIR no alvo e execução boa. Dor: sem sugestão.

## Limites
Apagar o app apaga os dados: exporte backup após cada treino. O backup não retoma um treino ainda em andamento em outro aparelho (as séries são preservadas). PWA não acessa Apple Health/Watch nem notifica com a tela bloqueada. Google Drive: salvar o backup manualmente.

## Revisão 0.3 — ChatGPT
Mantém IndexedDB v2 e nomes de bancos. Acrescenta pausa da sessão, repetição de alimentos recentes, melhores cargas por exercício/tipo, orientação técnica básica, bloqueio de aumento por recuperação desfavorável, volume nominal bilateral (assume reps por lado), limite superior da semana e validação de IDs duplicados na importação. Restauração admite metadados de sessão ativa e descanso quando ausentes no destino. Não substitui registros existentes. Fotos continuam manuais; substituições e favoritos explícitos ainda pendentes. Não inclui dados pessoais ou históricos reais.
Testes Node e sintaxe JS passaram. Tentativa de teste Chromium bloqueada pela política do ambiente (ERR_BLOCKED_BY_ADMINISTRATOR); não validado em navegador ou iPhone nesta revisão. Não usar como registro único antes de testar backup, restauração, retomada e offline. O arquivo teste_navegador.py é o teste herdado da v0.2, não executado nesta revisão.
