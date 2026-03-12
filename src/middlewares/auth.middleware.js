import passport from 'passport';

export const current = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err) return res.status(500).json({ status: 'error', message: 'Error en autenticación' });
    if (!user) return res.status(401).json({ status: 'error', message: 'No autenticado. Token inválido o expirado' });
    req.user = user;
    next();
  })(req, res, next);
};


export const authMiddleware = current;


export const adminOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ status: 'error', message: 'No autenticado' });
  if (req.user.role !== 'admin') return res.status(403).json({ status: 'error', message: 'Acceso denegado. Solo administradores' });
  next();
};


export const userOnly = (req, res, next) => {
  if (!req.user) return res.status(401).json({ status: 'error', message: 'No autenticado' });
  if (req.user.role !== 'user') return res.status(403).json({ status: 'error', message: 'Acceso denegado. Solo usuarios regulares' });
  next();
};


export const checkAuthView = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (err || !user) return res.redirect('/login');
    req.user = user;
    next();
  })(req, res, next);
};


export const redirectIfAuthenticated = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    if (user) return res.redirect('/products');
    next();
  })(req, res, next);
};


export const injectUser = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user) => {
    req.user = user || null;
    next();
  })(req, res, next);
};
