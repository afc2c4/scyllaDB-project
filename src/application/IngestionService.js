const sensorFactory = require('../domain/factories/SensorReadingFactory');
const readingRepository = require('../domain/repositories/ReadingRepository');

class IngestionService {
    constructor() {
        this.intervals = new Map();
    }

    start(sensorId, intervalMs = 1000) {
        if (this.intervals.has(sensorId)) {
            console.log(`⚠️  Ingestão já ativa para ${sensorId}`);
            return;
        }

        console.log(`🚀 Iniciando ingestão para Sensor ${sensorId} a cada ${intervalMs}ms`);

        const interval = setInterval(async () => {
            try {
                const reading = sensorFactory.createRandom(sensorId);
                await readingRepository.save(reading);
                // Opcional: logar a cada N leituras para não spammar
                process.stdout.write('.');
            } catch (err) {
                console.error(`❌ Erro na ingestão (${sensorId}):`, err.message);
            }
        }, intervalMs);

        this.intervals.set(sensorId, interval);
    }

    stop(sensorId) {
        if (this.intervals.has(sensorId)) {
            clearInterval(this.intervals.get(sensorId));
            this.intervals.delete(sensorId);
            console.log(`🛑 Ingestão parada para ${sensorId}`);
            return true;
        }
        return false;
    }

    stopAll() {
        for (const [id, interval] of this.intervals) {
            clearInterval(interval);
        }
        this.intervals.clear();
        console.log('🛑 Ingestão parada com segurança para TODOS os sensores.');
    }
}

module.exports = new IngestionService();
