# Resumo da Conversa e Histórico do Projeto ScyllaDB IoT

Este arquivo documenta o progresso, os desafios enfrentados e as soluções aplicadas durante o desenvolvimento deste laboratório.

## 🎯 Objetivo
Criar um sistema de ingestão de dados IoT (sensores de temperatura) utilizando **Node.js** e **ScyllaDB Cloud**, com uma interface gráfica para visualização em tempo real e consultas "Query-First" (últimas 24h).

## 🛠️ Implementação
Utilizamos uma arquitetura baseada em **Padrões de Projeto**:
- **Singleton**: `ScyllaClient.js` (Gerenciamento de conexão única).
- **Repository**: `ReadingRepository.js` (Abstração das queries CQL).
- **Factory**: `SensorReadingFactory.js` (Geração de dados).
- **Service**: `IngestionService.js` (Lógica de simulação).

## 🐛 Histórico de Problemas e Soluções (Troubleshooting)

Durante a execução, enfrentamos e resolvemos os seguintes erros:

### 1. Erro de Permissão do PowerShell (`npm start`)
- **Erro**: `O arquivo ...\npm.ps1 não pode ser carregado porque a execução de scripts foi desabilitada`.
- **Solução**: Executar via `cmd` ou usar `node src/interfaces/http/server.js` diretamente.

### 2. Erro de Conexão: `No host could be resolved` (Placeholder)
- **Causa**: O arquivo `.env` continha `node-x.scylladb.com`.
- **Solução**: Identificamos que era necessário substituir pelos IPs reais do cluster (`3.222...`, `98.89...`, etc).

### 3. Erro de Formato de IP: `No host could be resolved` (CIDR /32)
- **Causa**: Os IPs foram copiados com a máscara de rede (ex: `179.151.124.118/32`).
- **Solução**: Ajustamos o `ScyllaClient.js` para remover automaticamente o `/32` dos endereços.

### 4. Erro de Conexão: `ECONNREFUSED` (Porta 9042)
- **Causa**: O firewall do ScyllaDB Cloud bloqueou a conexão vinda do seu IP (`179.151...`).
- **Solução**: Adicionar o IP do cliente na lista de **Allowed IPs** no painel do Scylla Cloud.

### 5. Erro de Autenticação: `AuthenticationError`
- **Causa**: Usuário ou senha incorretos no `.env`.
- **Solução**: Resetar a senha do usuário `scylla` no painel do Cloud e atualizar o `.env`.

### 6. Erro de Schema: `Keyspace sensor_network does not exist`
- **Causa**: Tentativa de ingestão antes de criar a estrutura do banco.
- **Solução**: Clicar no botão **"🛠️ Configurar Banco (Schema)"** no Dashboard para rodar o script de criação.

## ✅ Estado Final
O sistema está funcional, conectando ao ScyllaDB Cloud, ingerindo dados e exibindo o gráfico em tempo real.

---
*Gerado automaticamente pelo Assistente Antigravity em 07/02/2026.*
