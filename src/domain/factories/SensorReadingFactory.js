class SensorReading {
    constructor(sensorId, temperature, time = new Date()) {
        this.sensorId = sensorId;
        this.temperature = temperature;
        this.time = time;
    }
}

class SensorReadingFactory {
    create(sensorId, temperature) {
        if (!sensorId) throw new Error('Sensor ID é obrigatório');
        // Validações de negócio poderiam estar aqui
        return new SensorReading(sensorId, parseFloat(temperature));
    }

    createRandom(sensorId) {
        // Simula uma temperatura entre 20.0 e 30.0 graus
        const randomTemp = (Math.random() * 10) + 20;
        return this.create(sensorId, randomTemp.toFixed(2));
    }
}

module.exports = new SensorReadingFactory();
