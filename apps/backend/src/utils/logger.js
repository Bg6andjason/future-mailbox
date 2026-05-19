function formatMetadata(metadata) {
  if (!metadata || Object.keys(metadata).length === 0) {
    return '';
  }

  return ` ${JSON.stringify(metadata)}`;
}

function write(level, message, metadata = {}) {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  const timestamp = new Date().toISOString();
  const payload = `[${timestamp}] ${level.toUpperCase()}: ${message}${formatMetadata(metadata)}`;

  if (level === 'error') {
    console.error(payload);
    return;
  }

  console.log(payload);
}

function info(message, metadata = {}) {
  write('info', message, metadata);
}

function error(message, metadata = {}) {
  write('error', message, metadata);
}

module.exports = {
  info,
  error,
};
