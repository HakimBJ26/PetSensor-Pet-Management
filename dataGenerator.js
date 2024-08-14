// here we generate data randomly like location and vitalSigns 
function generateData(petId) {
    return {
      petId,
      latitude: Math.random() * 180 - 90,
      longitude: Math.random() * 360 - 180,
      heartRate: Math.floor(Math.random() * (120 - 60 + 1)) + 60,
      temperature: (Math.random() * (39 - 37) + 37).toFixed(1) + ' °C',
      activityLevel: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      lastUpdated: new Date().toISOString()
    };
  }
  
  module.exports = { generateData };
  