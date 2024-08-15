// generate the vitalsigns of pet
function generateVitalSigns(petId) {
  return {
    petId,
    heartRate: Math.floor(Math.random() * (120 - 60 + 1)) + 60,
    temperature: (Math.random() * (39 - 37) + 37).toFixed(1) + ' °C',
    activityLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
    lastUpdated: new Date().toISOString(),
  };
}

module.exports = { generateVitalSigns };
