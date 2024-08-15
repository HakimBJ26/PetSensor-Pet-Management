// // the main app is here, we call each service(auth,data generation) and launch the websocket server
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { PET_IDS, DEVICES, TOKENS, PORT, DATA_SENDING_FREQUENCY, TIME_TO_cLOSE_SOME_DEVICE_FOR_TESTING, DELAY_TO_RETRANSMIT, WEBSOCKET_PATH } = require('./constant/constants');
const { authenticateAllDevices } = require('./service/authService');
const { generateLocationData,  } = require('./dataGenerator/locationGenerator');
const {  generateVitalSigns } = require('./dataGenerator/vitalSignsGenerator');


const app = express();

app.use(express.json());

const wssDevices = {};

function createWebSocketServerForDevice(petId, index) {
  const devicePath = `${WEBSOCKET_PATH}${index + 1}`;
  const wss = new WebSocket.Server({ noServer: true });

  wss.on('connection', (ws) => {
    console.log(`WebSocket connection established on ${devicePath}`);

    const sendData = () => {
      const locationData = generateLocationData(petId);
      const vitalSigns = generateVitalSigns(petId);

      const message = {
        token: TOKENS[`device${index + 1}`],
        locationData,
        vitalSigns
      };

      ws.send(JSON.stringify(message));
      console.log(`Data sent for ${devicePath}:`, message);
    };

    setTimeout(() => {
      const interval = setInterval(sendData, DATA_SENDING_FREQUENCY);

      if ([1, 3, 5].includes(index)) { 
        setTimeout(() => {
          ws.close();
          console.log(`Closing connection for ${devicePath}`);
        }, TIME_TO_cLOSE_SOME_DEVICE_FOR_TESTING); 
      }

      ws.on('close', () => {
        clearInterval(interval);
      });
    }, DELAY_TO_RETRANSMIT); 
  });

  return wss;
}

async function startWebSocketServer() {
  await authenticateAllDevices(DEVICES);

  PET_IDS.forEach((petId, index) => {
    const devicePath = `/device${index + 1}`;
    wssDevices[devicePath] = createWebSocketServerForDevice(petId, index);
  });

  const server = http.createServer(app);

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

  server.listen(PORT, () => {
    console.log(`Mock server listening at http://localhost:${PORT}`);
  });
}

startWebSocketServer();
