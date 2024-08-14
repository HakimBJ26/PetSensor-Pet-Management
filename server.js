const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const axios = require('axios');
const app = express();
const port = 4000;

app.use(express.json());

const petIds = [1, 10, 11, 12, 13, 14];

const devices = [
  { deviceId: 1, secretPass: 'yourSecretPass' },
  { deviceId: 2, secretPass: 'secret1' },
  { deviceId: 3, secretPass: 'secret2' },
  { deviceId: 4, secretPass: 'secret3' },
  { deviceId: 5, secretPass: 'secret4' },
  { deviceId: 6, secretPass: 'secret5' }
];

// store the tokens for each device
const tokens = {};


async function authenticateDevice(deviceId, secretPass) {
  try {
    const response = await axios.post('http://localhost:8090/api/devices/authenticate', null, {
      params: {
        deviceId,
        secretPass
      }
    });

   
    tokens[`device${deviceId}`] = response.data.token;
    console.log(`Device ${deviceId}: Received token:`, response.data.token);
  } catch (error) {
    if (error.response) {
      console.error(`Device ${deviceId}: Error response:`, error.response.data);
    } else if (error.request) {
      console.error(`Device ${deviceId}: Error request:`, error.request);
    } else {
      console.error(`Device ${deviceId}: Error message:`, error.message);
    }
  }
}


async function authenticateAllDevices() {
  for (const device of devices) {
    await authenticateDevice(device.deviceId, device.secretPass);
  }
}

function generateData(petId) {
  return {
    petId: petId,
    latitude: Math.random() * 180 - 90,
    longitude: Math.random() * 360 - 180,
    heartRate: Math.floor(Math.random() * (120 - 60 + 1)) + 60,
    temperature: (Math.random() * (39 - 37) + 37).toFixed(1) + ' °C',
    activityLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
    lastUpdated: new Date().toISOString()
  };
}

const server = http.createServer(app);
const wssDevices = {};

async function startWebSocketServer() {
  await authenticateAllDevices();

  petIds.forEach((petId, index) => {
    const devicePath = `/device${index + 1}`;
    wssDevices[devicePath] = new WebSocket.Server({ noServer: true });

    wssDevices[devicePath].on('connection', (ws) => {
      console.log(`WebSocket connection established on ${devicePath}`);

      const sendData = () => {
        const data = generateData(petId);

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

     
        const message = {
          token: tokens[`device${index + 1}`], 
          locationData,
          vitalSigns
        };

        ws.send(JSON.stringify(message));
        console.log(`Data sent for ${devicePath}:`, message);
      };

    
      setTimeout(() => {
        const interval = setInterval(sendData, 2000);

       
        if (index === 1 || index === 3 || index === 5) { // close for devices 2, 4, 6
          setTimeout(() => {
            ws.close();
            console.log(`Closing connection for ${devicePath}`);
          }, 10000); // Close some devices after 10 seconds
        }

        ws.on('close', () => {
          clearInterval(interval);
        });
      }, 1000); 
    });
  });

  server.on('upgrade', (request, socket, head) => {
    const pathname = new URL(request.url, `http://${request.headers.host}`).pathname;

    if (wssDevices[pathname]) {
      wssDevices[pathname].handleUpgrade(request, socket, head, (ws) => {
        wssDevices[pathname].emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  server.listen(port, () => {
    console.log(`Mock server listening at http://localhost:${port}`);
  });
}

startWebSocketServer();
