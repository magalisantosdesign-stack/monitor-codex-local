# Histórico de versões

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
