const scyllaClient = require('./ScyllaClient');

class DatabaseSetup {
    async run() {
        const client = await scyllaClient.getInstance();

        console.log('🛠️  Iniciando Setup do Banco de Dados...');

        // 1. Criar Keyspace
        const createKeyspaceQuery = `
      CREATE KEYSPACE IF NOT EXISTS sensor_network
      WITH replication = {'class': 'NetworkTopologyStrategy', 'replication_factor': 3}
      AND durable_writes = true;
    `;
        // Nota: Em produção Scylla Cloud, o replication factor pode variar, mas NetworkTopologyStrategy é padrão.
        // Para simplificar local ou cloud free tier, 'SimpleStrategy' as vezes é usado, mas vamos focar no Cloud.

        try {
            await client.execute(createKeyspaceQuery);
            console.log('1️⃣  Keyspace "sensor_network" verificado/criado.');
        } catch (e) {
            console.warn('⚠️  Aviso ao criar keyspace (pode já existir ou erro de permissão):', e.message);
        }

        // Trocar para o keyspace (caso a conexão inicial tenha sido sem ele)
        await client.execute('USE sensor_network');

        // 2. Criar Tabela com TWCS
        // Query-First: "Qual a temperatura do sensor X nas últimas 24 horas?"
        // Partition Key: sensor_id
        // Clustering Key: time (DESC) -> para pegar as últimas primeiro
        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS sensor_network.readings (
        sensor_id text,
        time timestamp,
        temperature double,
        PRIMARY KEY ((sensor_id), time)
      ) WITH CLUSTERING ORDER BY (time DESC)
      AND compaction = {
        'class': 'TimeWindowCompactionStrategy',
        'compaction_window_unit': 'HOURS',
        'compaction_window_size': 24
      };
    `;

        await client.execute(createTableQuery);
        console.log('2️⃣  Tabela "readings" verificada/criada com TimeWindowCompactionStrategy.');

        console.log('✅ Setup Concluído!');
    }
}

module.exports = new DatabaseSetup();
