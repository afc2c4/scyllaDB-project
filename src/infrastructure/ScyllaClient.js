require('dotenv').config();
const cassandra = require('cassandra-driver');

class ScyllaClient {
    constructor() {
        if (ScyllaClient.instance) {
            return ScyllaClient.instance;
        }

        this.client = null;
        this.connected = false;
        ScyllaClient.instance = this;
    }

    async connect() {
        if (this.connected) return this.client;

        console.log('🔄 Conectando ao ScyllaDB Cloud...');

        const authProvider = new cassandra.auth.PlainTextAuthProvider(
            process.env.SCYLLA_USERNAME,
            process.env.SCYLLA_PASSWORD
        );

        const contactPoints = process.env.SCYLLA_NODES
            ? process.env.SCYLLA_NODES.split(',').map(s => s.trim().split('/')[0])
            : ['127.0.0.1'];

        console.log('📡 Tentando conectar em:', contactPoints);
        const localDataCenter = process.env.SCYLLA_DC || 'datacenter1';

        // Configuração base
        let config = {
            authProvider,
            localDataCenter,
            keyspace: 'sensor_network' // Tentaremos conectar direto, se falhar (ex: setup inicial), trataremos
        };

        // Se tiver Bundle, usa o Bundle (Cloud)
        if (process.env.SCYLLA_BUNDLE) {
            config = {
                cloud: { secureConnectBundle: process.env.SCYLLA_BUNDLE },
                authProvider,
                keyspace: 'sensor_network'
            };
        } else {
            // Se usar IPs diretos
            config.contactPoints = contactPoints;
        }

        try {
            this.client = new cassandra.Client(config);
            await this.client.connect();
            this.connected = true;
            console.log('✅ ScyllaDB Conectado com Sucesso!');
        } catch (err) {
            // Se falhar por keyspace inexistente, tenta conectar sem keyspace para rodar o setup
            if (err.message.includes('Keyspace') || err.name === 'NoHostAvailableError') {
                console.warn('⚠️  Falha ao conectar no keyspace específico. Tentando conexão raiz para Setup...');
                delete config.keyspace;
                this.client = new cassandra.Client(config);
                await this.client.connect();
                this.connected = true;
                console.log('✅ Conexão Raiz Estabelecida (Modo Setup).');
            } else {
                console.error('❌ Erro Crítico na Conexão:', err);
                throw err;
            }
        }

        return this.client;
    }

    async getInstance() {
        if (!this.connected) {
            await this.connect();
        }
        return this.client;
    }
}

module.exports = new ScyllaClient();
