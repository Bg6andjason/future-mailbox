function send(res, statusCode, payload) {
  return res.status(statusCode).json(payload);
}

function ok(res, data = null, message = 'OK') {
  return send(res, 200, {
    success: true,
    message,
    data,
  });
}

function created(res, data = null, message = 'Created') {
  return send(res, 201, {
    success: true,
    message,
    data,
  });
}

module.exports = {
  ok,
  created,
};
