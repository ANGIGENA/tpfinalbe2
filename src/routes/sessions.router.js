import { Router } from 'express';
import passport from 'passport';
import { current } from '../middlewares/auth.middleware.js';
import {
  register, login, getCurrent, logout,
  requestPasswordReset, resetPassword,
} from '../controllers/sessions.controller.js';

const router = Router();

router.post('/register', (req, res, next) => {
  passport.authenticate('register', { session: false }, (err, user, info) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (!user) return res.status(400).json({ status: 'error', message: info?.message || 'Error al registrar usuario' });
    req.user = user;
    next();
  })(req, res, next);
}, register);

router.post('/login', (req, res, next) => {
  passport.authenticate('login', { session: false }, (err, user, info) => {
    if (err) return res.status(500).json({ status: 'error', message: err.message });
    if (!user) return res.status(401).json({ status: 'error', message: info?.message || 'Credenciales incorrectas' });
    req.user = user;
    next();
  })(req, res, next);
}, login);


router.get('/current', current, getCurrent);
router.post('/logout', logout);


router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password/:token', resetPassword);

export default router;
