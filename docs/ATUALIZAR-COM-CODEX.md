# Atualizar o Monitor Codex Local com o Codex

Este roteiro é para quem já instalou o painel e quer atualizar sem perder tarefas, vínculos, preferências ou histórico. Ele orienta o agente Codex; não é um script executado por dois cliques.

## Como pedir

Abra **a pasta da instalação atual** como projeto no Codex e envie:

> Leia docs/ATUALIZAR-COM-CODEX.md e atualize esta instalação do Monitor Codex Local para a última versão estável oficial. Faça e confira o backup antes de substituir arquivos, preserve meus dados e configurações, mantenha a mesma pasta e valide o resultado. Não feche o ChatGPT/Codex nem altere os hooks sem necessidade.

Se a versão antiga ainda não tem este arquivo, envie ao Codex:

> Leia o roteiro em https://github.com/magalisantosdesign-stack/monitor-codex-local/blob/main/docs/ATUALIZAR-COM-CODEX.md e atualize a instalação nesta pasta seguindo essas instruções, com backup e preservação das minhas tarefas e histórico.

## Instruções para o agente

Execute este roteiro somente quando o usuário pedir a atualização desta instalação. Criar, revisar ou distribuir este documento não autoriza atualizar dados pessoais, iniciar o painel ou configurar hooks. Leia o README, o AGENTS.md e as notas da versão de origem e de destino. O pedido de atualização autoriza as etapas reversíveis necessárias abaixo; peça intervenção apenas quando faltar uma informação indispensável, uma permissão do sistema ou uma ação humana no Codex.

### 1. Identificar a instalação e os pré-requisitos

- Resolva a pasta atual pelo `package.json`: o nome deve ser `monitor-codex-local`. Confira `Abrir-Monitor.cmd`, `src` e `public`. Não atualize a versão NocoBase.
- Use a instalação atual como destino permanente. Se o projeto aberto for apenas um download novo ou houver mais de um destino possível, peça a pasta correta antes de encerrar ou substituir qualquer instalação.
- Informe versão instalada, pasta de destino e versão pretendida. Verifique Node.js 24 ou superior, permissão de gravação e espaço para pacote e backup. Se faltar Node compatível, oriente ou instale pela fonte oficial com a autorização de sistema necessária; não remova versões de outros projetos.
- Leia somente a configuração necessária para resolver porta, `instanceId` e diretório de dados. Considere `config.local.json`, `CODEX_MONITOR_CONFIG`, `CODEX_MONITOR_DATA` e demais variáveis reconhecidas por `src/config.mjs`. Não imprima valores sensíveis.
- Se houver checkout Git, confira alterações locais. Preserve `.git`; não use reset, clean, stash, commit ou push para atualizar. Personalizações conflitantes precisam ser esclarecidas antes da substituição.

### 2. Obter e verificar a versão oficial

- Consulte a última release estável de **magalisantosdesign-stack/monitor-codex-local**, em https://github.com/magalisantosdesign-stack/monitor-codex-local/releases/latest . Não escolha versões de teste, forks ou uma versão inferior à instalada. Se já estiver atualizada, informe e finalize sem copiar arquivos.
- Baixe o ZIP Windows e o arquivo `.sha256` correspondentes para uma pasta temporária separada. Não peça credenciais se os arquivos públicos estiverem acessíveis sem login. Verifique o SHA-256 do ZIP antes de extrair.
- Inspecione os nomes do ZIP antes de extrair: recuse caminhos absolutos, `..`, links e destinos fora da pasta temporária. Valide nome e versão do pacote e cada hash de `SHA256SUMS.txt`. O conjunto de arquivos deve corresponder a `package.json` e seu manifesto público, mais o arquivo de hashes.
- Recuse um pacote que inclua dados privados, `.local`, `config.local.json`, `.git`, bancos ou logs. Confira os arquivos necessários e as notas de atualização. Não execute código baixado antes dessa validação.
- O pacote pronto já inclui a interface compilada. Não use `npm install`, `npm ci` ou compilação para uma atualização normal pelo ZIP.

### 3. Encerrar somente o monitor escolhido

- Consulte `/app-info` na porta configurada e confira `service` e `instanceId` da instalação escolhida, sem expor o token de sessão.
- Se essa cópia estiver em execução, solicite seu encerramento por `/shutdown` com a sessão dessa instância ou pelo seu `Encerrar-Monitor.cmd`. Aguarde a saída real. HTTP 503, timeout ou tela desconectada não provam encerramento.
- Se a porta pertencer a outro programa ou a outra cópia, não o encerre. Se não for possível confirmar a saída da instalação escolhida, pare antes da cópia e explique o impedimento.
- Não feche ChatGPT/Codex, outros monitores ou processos Node por nome. Não use taskkill genérico nem mate um PID apenas porque consta num arquivo antigo.

### 4. Fazer e conferir o backup

- Crie uma pasta privada de backup com data e hora e nome único, sem sobrescrever backups anteriores. Ela deve ficar **fora da instalação e de todos os diretórios que serão copiados**, evitando cópia recursiva para dentro de si mesma.
- Copie `.local` inteira, `config.local.json` se existir e qualquer configuração/diretório de dados personalizado efetivamente usado. Não copie configurações globais do Codex, credenciais, perfis de navegador ou dados de outras instalações.
- Guarde também os arquivos públicos antigos que serão substituídos e o manifesto da versão instalada. Isso permite desfazer a atualização. Mantenha arquivos antigos que deixaram de fazer parte do manifesto; não faça limpeza automática.
- Não siga links simbólicos ou junctions silenciosamente na cópia: identifique o destino e separe os dados autorizados. Diante de caminho ambíguo ou pertencente a outro projeto, esclareça antes de copiar.
- Releia o backup e compare quantidade de arquivos, tamanhos e SHA-256 com as origens. Registre localmente versão, data, arquivos e hashes necessários para restaurar; não inclua conteúdo de chats nem publique esse registro.
- Se houver bancos SQLite, confirme que o aplicativo está parado e copie o diretório completo, incluindo arquivos auxiliares existentes. Registre localmente uma referência de integridade das tarefas e do histórico por leitura de metadados/contagens, sem listar títulos, links ou IDs no chat.
- Se a cópia ou a conferência falhar, não substitua nenhum arquivo da instalação.

### 5. Aplicar preservando a instalação

- Copie somente `package.json` e os arquivos públicos do manifesto validado para **a mesma pasta permanente**, mantendo a estrutura. Verifique cada caminho de destino e recuse qualquer saída da pasta ou passagem por links que redirecionem a escrita.
- Preserve `.local`, as configurações privadas, dados personalizados, backups, atalhos e `.git`. Não apague a pasta instalada, não faça espelhamento com exclusão e não remova arquivos particulares.
- Confira os hashes de todos os arquivos aplicados contra o pacote validado e confirme a versão pelo novo `package.json`.
- Compare os dados e configurações preservados com a referência feita antes da cópia, antes de iniciar novamente. Uma alteração inesperada exige investigação; não anuncie preservação apenas porque os arquivos existem.

### 6. Verificar configuração e funcionamento

- Mantendo pasta, Node e comando de hook, não reconfigure os hooks por rotina. Se as notas ou a comparação da definição mostrarem mudança necessária, apresente o motivo, preserve outros handlers e siga `Configurar-Codex.cmd`. A confiança no Codex continua sendo revisão humana; não a conceda nem use bypass.
- Inicie somente esta cópia por `Abrir-Monitor.cmd`, abra a interface e confirme em `/app-info` a versão e a instância corretas. Confira **Tarefas → Monitor Codex → Uso do Codex**.
- Confirme que as tarefas anteriores e o histórico continuam acessíveis. Use leitura dos registros e metadados; não leia prompts, respostas, transcrições ou credenciais. Ausência temporária de cota/tokens não significa perda de histórico ou consumo zero.
- Teste o encerramento e confirme a saída do processo desta cópia. Reabra se ela estava aberta antes da atualização; se estava fechada, deixe-a encerrada após a validação.
- Não crie tarefas reais, altere links, envie mensagens a outros chats, consuma redefinições ou encerre ChatGPT/Codex para produzir um teste. Se uma verificação depender de atividade humana, informe-a como pendente.

### 7. Se houver falha

- Pare a cópia atualizada antes de restaurar. Preserve os arquivos e dados do estado que falhou numa pasta privada separada; nunca sobrescreva o único backup.
- Se houve falha de cópia ou validação e nenhum uso posterior, restaure os arquivos públicos antigos e, se necessário, o conjunto completo de dados/configuração do backup conferido. Confira novamente os hashes e a versão restaurada.
- Se surgiram novas tarefas ou registros depois do backup, preserve ambos os estados e peça orientação antes de restaurar dados antigos sobre os novos. Não faça downgrade de banco em uso nem tente reparar corrupção silenciosamente.
- Não diga que a atualização funcionou após rollback. Informe o erro, a versão mantida/restaurada e o caminho do backup. Preserve o backup mesmo após sucesso; não o envie ao GitHub.

## Entrega esperada

Informe, de forma curta: versão anterior e nova; pasta atualizada; localização do backup conferido; testes aprovados; estado final aberto/encerrado; e pendências humanas reais. Se algo não puder ser concluído, identifique a etapa e continue apenas com trabalho independente e seguro. Não publique código ou dados, não crie serviços e não configure início automático com Windows como parte da atualização.
