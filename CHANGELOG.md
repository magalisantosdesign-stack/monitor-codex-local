# Histórico de versões

## 0.1.8 — 03/12/2026

### Kanban diário

- Respondido fica reservado a sinais de hoje; último sinal de dias anteriores vai para Sem sinal pela data local, preservando estado real, pendências e Stand-by.
- Kanban com altura limitada, rolagem vertical por coluna e setas para navegar entre colunas sem descer até o último cartão.
- Sem sinal reúne os chats sem estado conhecido, sem coluna separada Estado não confirmado; detalhes de confirmação continuam no cartão.
- Dentro do dia atual, chats com leitura pendente permanecem na coluna do último estado observado, com aviso explícito, em vez de serem deslocados ao extremo direito.
- Contagens de acompanhamento e Stand-by mostram o total dos vínculos únicos; a API preserva a informação de leitura não confirmada.
- Chats encerrados elegíveis podem entrar em Stand-by mesmo sem confirmação recente; pendências humanas continuam protegidas.

### Abertura do monitor

- O iniciador reconhece a instância em execução pela identificação leve, sem esperar leitura de status e eventos.
- Uma conexão lenta ou não confirmada impede iniciar outra cópia; o diagnóstico distingue essa condição de porta ocupada e servidor encerrado.
- Regressão isolada cobre status indisponível, porta silenciosa e identificação de outra instalação.

### Consultas durante o fechamento do Codex

- Consultas de tokens da conta no Windows só iniciam com o aplicativo Codex disponível e após 20 segundos de inicialização.
- O fechamento/reinício do Codex cancela a árvore da consulta, mesmo com o painel ainda aberto; valores anteriores e histórico são preservados.
- O painel informa quando a leitura da conta está pausada e volta a tentar automaticamente.
- Contextos de sessões encerradas deixam de ser reutilizados em consultas de status/cota.
- Testes de fechamento e reabertura de aplicativo fictício sem reiniciar o leitor do monitor.

## 0.1.7 — 21/10/2026

- Roteiro ATUALIZAR-COM-CODEX.md para atualização assistida com backup conferido, preservação de dados, validação e restauração em caso de falha.
- README e guia de backup com caminhos separados para atualização assistida ou manual, incluindo instruções para versões antigas sem o roteiro.
- Documento incluído no manifesto público e no ZIP Windows; nenhuma atualização é executada apenas ao abrir o Markdown.

## 0.1.6 — 21/10/2026

- Consultas de consumo no Windows com árvore de processos protegida por Job Object privado; processos derivados terminam com a consulta ou o monitor.
- Encerramento com prazo instalado antes das consultas pendentes, cancelamento e espera da limpeza.
- Interface deixa de tratar HTTP 503 ou timeout como confirmação de processo encerrado.
- Testes com executáveis fictícios verificam sucesso, timeout, cancelamento, queda do supervisor/proprietário e preservação de processos alheios.

## 0.1.5 — 16/10/2026

- Ícone personalizado para a aba do navegador e o atalho do Windows, em sete tamanhos.
- Guias de instalação com criação de atalho e escolha do ícone, incluindo instalação assistida pelo Codex.
- Ícone incluído no pacote público, com validação de formato e teste de entrega pelo servidor local.

## 0.1.4 — 15/10/2026

- Colunas do Kanban de tarefas com fundos coloridos por situação e cabeçalhos destacados.
- Cores adaptadas aos temas claro e escuro, preservando o contraste dos cartões.
- Imagem de demonstração da aba Tarefas atualizada no README.

## 0.1.3 — 15/10/2026

- Comando de hook compatível com CMD e PowerShell, incluindo Node em pasta com espaços.
- Configurador testa o comando com eventos fictícios antes de instalar.
- Atualização remove somente variantes antigas do comando desta cópia.
- Revisão de confiança continua humana; não há bypass automático.
- Documentação com instalação assistida/manual, backup e imagens fictícias para distribuição.

## 0.1.2 — 15/10/2026

- Assistente de configuração com confirmação, preservação de handlers e verificação de 9/9 eventos.
- Avisos separados para configuração pendente e instalação aguardando primeiro sinal.
- Diagnóstico com contagem de eventos; versão da API obtida de package.json.

## 0.1.1 — 15/10/2026

- Iniciador aguarda a chamada ao navegador padrão.
- CMDs compatíveis com instalações do Node que usam `node.cmd`.
- Janela permanece aberta em falha, com endereço e orientação de diagnóstico.

## 0.1.0 — 14/10/2026

- Primeira versão independente: Tarefas, Monitor Codex e Uso do Codex.
- Cadastro local em SQLite, vínculo de chats, atualização automática e Stand-by.
- Cota, renovação, redefinições, períodos de tokens, filtros e histórico local.
- Temas claro/escuro, demonstração fictícia e encerramento do próprio processo.
- Interface compilada incluída no pacote; sem NocoBase, Docker ou extensão.
