const healthService = require('../services/health.service');
const response = require('../utils/response');

function check(req, res) {
  response.ok(res, healthService.getStatus(), 'Backend service is healthy');
}

module.exports = {
  check,
};
