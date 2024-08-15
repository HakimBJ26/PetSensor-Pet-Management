// the devices are getting authentificated and obtain a token
const axios = require('axios');
const { TOKENS,AUTH_URL } = require('../constant/constants');

async function authenticateDevice(deviceId, secretPass) {
  try {
    const response = await axios.post(AUTH_URL, null, {
      params: { deviceId, secretPass }
    });

    TOKENS[`device${deviceId}`] = response.data.token;
    console.log(`Device ${deviceId}: Received token:`, response.data.token);
  } catch (error) {
    handleAuthenticationError(deviceId, error);
  }
}

function handleAuthenticationError(deviceId, error) {
  if (error.response) {
    console.error(`Device ${deviceId}: Error response:`, error.response.data);
  } else if (error.request) {
    console.error(`Device ${deviceId}: Error request:`, error.request);
  } else {
    console.error(`Device ${deviceId}: Error message:`, error.message);
  }
}

async function authenticateAllDevices(devices) {
  for (const { deviceId, secretPass } of devices) {
    await authenticateDevice(deviceId, secretPass);
  }
}

module.exports = { authenticateAllDevices };
