const authService = require('../services/auth.service');
const AppError = require('../errors/app-error');

function authenticate(req, res, next) {
  try {
    const authorization = req.headers.authorization || '';
    const [scheme, token] = authorization.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError('缺少登入憑證', 401);
    }

    const payload = authService.verifyToken(token);

    req.user = {
      id: Number(payload.sub),
      email: payload.email,
    };

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
