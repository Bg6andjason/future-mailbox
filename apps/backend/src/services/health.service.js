function getStatus() {
  return {
    success: true,
    message: 'Backend service is healthy',
  };
}

module.exports = {
  getStatus,
};
