const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const app = express();
const port = 4000;

app.use(express.json());

const petIds = [1, 10, 11, 12, 13];

function generateData() {
    return {
        petId: petIds[Math.floor(Math.random() * petIds.length)],
        latitude: Math.random() * 180 - 90,
        longitude: Math.random() * 360 - 180,
        heartRate: Math.floor(Math.random() * (120 - 60 + 1)) + 60,
        temperature: (Math.random() * (39 - 37) + 37).toFixed(1) + ' °C',
        activityLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
        lastUpdated: new Date().toISOString()
    };
}

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('WebSocket connection established');

    const sendData = () => {
        const data = generateData();

        const locationData = {
            petId: data.petId,
            latitude: data.latitude,
            longitude: data.longitude,
        };

        const vitalSigns = {
            petId: data.petId,
            heartRate: data.heartRate,
            temperature: data.temperature,
            activityLevel: data.activityLevel,
            lastUpdated: data.lastUpdated,
        };

        ws.send(JSON.stringify({ locationData, vitalSigns }));
        console.log('LocationData sent:', locationData);
        console.log('VitalSigns sent:', vitalSigns);
    };

    const interval = setInterval(sendData, 2000);

    ws.on('close', () => {
        clearInterval(interval);
    });
});

server.listen(port, () => {
    console.log(`Mock server listening at http://localhost:${port}`);
});
