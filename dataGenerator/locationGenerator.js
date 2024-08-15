// generate the location of pet
function generateLocationData(petId) {
    return {
      petId,
      latitude: Math.random() * 180 - 90,
      longitude: Math.random() * 360 - 180,
    };
  }
  
  
  module.exports = { generateLocationData };
  