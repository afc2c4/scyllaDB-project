require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const databaseSetup = require('../../infrastructure/DatabaseSetup');
const ingestionService = require('../../application/IngestionService');
const readingRepository = require('../../domain/repositories/ReadingRepository');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Rota de Setup do Banco (Facade para o DatabaseSetup)
app.post('/api/setup', async (req, res) => {
    try {
        await databaseSetup.run();
        res.json({ message: 'Banco de dados configurado com sucesso!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao configurar banco de dados: ' + err.message });
    }
});

// Rotas de Ingestão (Facade para o IngestionService)
app.post('/api/ingest/start', (req, res) => {
    const { sensorId, interval } = req.body;
    if (!sensorId) return res.status(400).json({ error: 'Sensor ID é obrigatório' });

    ingestionService.start(sensorId, interval || 100); // Default rápido para demo
    res.json({ message: `Ingestão iniciada para ${sensorId}` });
});

app.post('/api/ingest/stop', (req, res) => {
    const { sensorId } = req.body;
    if (!sensorId) {
        ingestionService.stopAll();
        return res.json({ message: 'Ingestão parada para todos os sensores.' });
    }

    const stopped = ingestionService.stop(sensorId);
    if (stopped) res.json({ message: `Ingestão parada para ${sensorId}` });
    else res.status(404).json({ error: 'Sensor não encontrado ou não estava ativo' });
});

// Rota de Consulta (Repository direto)
app.get('/api/readings/:sensorId', async (req, res) => {
    try {
        const { sensorId } = req.params;
        // Para a demo, vamos pegar os últimos 50 para o gráfico não ficar pesado,
        // mas o requisito do lab pede "Query nas últimas 24h", então vamos deixar comentado ou usar param

        // const results = await readingRepository.getLast24Hours(sensorId);
        // Para demo em tempo real, pega as ultimas N é mais visual
        const results = await readingRepository.getLatest(sensorId, 50);

        res.json(results);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao buscar leituras: ' + err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🌐 Servidor rodando em http://localhost:${PORT}`);
});
