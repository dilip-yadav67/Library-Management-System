const jwt = require('jsonwebtoken');

module.exports = function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Login required' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.uid = payload.id;
    // Demo user sirf dekh sakta hai, koi bhi change nahi
    if (payload.demo && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      return res.status(403).json({ message: 'Demo mode: changes ke liye Login ya Sign up karein' });
    }
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Session expired, please login again' });
  }
};
