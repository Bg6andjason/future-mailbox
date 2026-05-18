require('dotenv').config();

const app = require('./app');
const { startLettersDeliveryJob } = require('./jobs/letters-delivery.job');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
  startLettersDeliveryJob();
});
