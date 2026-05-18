const express = require('express');

const apiRoutes = require('./routes');
const healthRoutes = require('./routes/health.routes');

const app = express();

app.use(express.json());

app.use('/api', apiRoutes);
app.use('/health', healthRoutes);

module.exports = app;
