const scyllaClient = require('../../infrastructure/ScyllaClient');

class ReadingRepository {
    constructor() {
        this.insertQuery = `
      INSERT INTO sensor_network.readings (sensor_id, time, temperature)
      VALUES (?, ?, ?)
    `;

        this.selectLast24hQuery = `
      SELECT * FROM sensor_network.readings
      WHERE sensor_id = ?
      AND time > ?
    `;
    }

    async save(reading) {
        const client = await scyllaClient.getInstance();
        await client.execute(this.insertQuery, [
            reading.sensorId,
            reading.time,
            reading.temperature
        ], { prepare: true });
    }

    async getLast24Hours(sensorId) {
        const client = await scyllaClient.getInstance();
        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const result = await client.execute(this.selectLast24hQuery, [
            sensorId,
            twentyFourHoursAgo
        ], { prepare: true });

        return result.rows;
    }

    // Método extra para a GUI (pegar ultimas N leituras independente do tempo para ver fluidez)
    async getLatest(sensorId, limit = 50) {
        const client = await scyllaClient.getInstance();
        const query = `SELECT * FROM sensor_network.readings WHERE sensor_id = ? LIMIT ?`;
        const result = await client.execute(query, [sensorId, limit], { prepare: true });
        return result.rows;
    }
}

module.exports = new ReadingRepository();
