# Laboratório IoT ScyllaDB - Padrões de Projeto

Este projeto demonstra um sistema de ingestão de dados IoT de alta performance utilizando **ScyllaDB Cloud**. A arquitetura segue princípios de **Design Patterns** para garantir modularidade e escalabilidade.

## 🏗️ Padrões de Projeto Utilizados

### 1. Singleton (Infraestrutura)
Utilizado na classe `ScyllaClient` para garantir que **apenas uma conexão** com o banco de dados seja aberta e compartilhada por toda a aplicação. Conexões com Scylla/Cassandra são custosas para serem abertas repetidamente.

### 2. Repository (Domínio)
O `ReadingRepository` abstrai a complexidade das consultas CQL. O restante da aplicação não sabe que existe um banco de dados, apenas chama métodos como `save(reading)` ou `getLast24Hours(sensorId)`.

### 3. Factory Method (Domínio)
A `SensorReadingFactory` encapsula a lógica de criação de novos objetos de leitura, garantindo que todos tenham a estrutura correta (ID, timestamp, valor) e validando os dados antes de serem processados.

### 4. Service Layer (Aplicação)
O `IngestionService` orquestra o fluxo de dados. Ele usa a Factory para criar dados simulados e o Repository para salvá-los, mantendo a regra de negócio separada da infraestrutura.

## 🚀 Como Executar

1.  **Configuração**:
    Renomeie o arquivo `.env.example` para `.env` e preencha com suas credenciais do ScyllaDB Cloud.
    ```ini
    SCYLLA_USERNAME=scylla
    SCYLLA_PASSWORD=sua_senha
    SCYLLA_NODES=node-1.scylladb.com,node-2.scylladb.com
    # Ou use o Bundle se preferir (caminho absoluto)
    # SCYLLA_BUNDLE=C:\caminho\para\connect-bundle.yaml
    SCYLLA_DC=AWS_US_EAST_1
    ```

2.  **Instalação**:
    ```bash
    npm install
    ```

3.  **Execução**:
    ```bash
    node src/interfaces/http/server.js
    ```

4.  **Uso**:
    Abra `http://localhost:3000` no seu navegador.
    - Clique em **"Configurar Banco"** para criar o Schema.
    - Clique em **"Iniciar Ingestão"** para começar a gerar dados.
    - Acompanhe o gráfico em tempo real.

## 📂 Estrutura

- `src/infrastructure`: Conexão com DB e Scripts de Setup.
- `src/domain`: Regras de negócio, Repositórios e Factories.
- `src/application`: Serviços que coordenam as ações.
- `src/interfaces`: API REST e Servidor Web.
- `public`: Interface Gráfica (Dashboard).
