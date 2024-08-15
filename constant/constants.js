// the constants needed devices , petsId ,token , port 
const PET_IDS = [1, 10, 11, 12, 13, 14];

const DEVICES = [
  { deviceId: 1, secretPass: 'yourSecretPass' },
  { deviceId: 2, secretPass: 'secret1' },
  { deviceId: 3, secretPass: 'secret2' },
  { deviceId: 4, secretPass: 'secret3' },
  { deviceId: 5, secretPass: 'secret4' },
  { deviceId: 6, secretPass: 'secret5' }
];

const TOKENS = {};

const PORT = 4000;

const DATA_SENDING_FREQUENCY=2000 

const DELAY_TO_RETRANSMIT=1000

const TIME_TO_cLOSE_SOME_DEVICE_FOR_TESTING=10000 


const AUTH_URL = 'http://localhost:8090/api/devices/authenticate'

const WEBSOCKET_PATH = '/device'

module.exports = { PET_IDS, DEVICES, TOKENS,PORT,AUTH_URL ,DATA_SENDING_FREQUENCY,TIME_TO_cLOSE_SOME_DEVICE_FOR_TESTING,WEBSOCKET_PATH
   , DELAY_TO_RETRANSMIT};
