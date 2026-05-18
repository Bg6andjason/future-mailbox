const healthService = require('../services/health.service');

function check(req, res) {
  res.status(200).json(healthService.getStatus());
}

module.exports = {
  check,
};
