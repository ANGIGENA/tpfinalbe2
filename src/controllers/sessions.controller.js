import { generateToken } from '../utils/jwt.utils.js';
import { UserDTO } from '../dao/dtos/user.dto.js';
import { UserService } from '../services/user.service.js';

const userService = new UserService();

export const register = (req, res) => {
  res.status(201).json({
    status: 'success',
    message: 'Usuario registrado exitosamente',
    payload: new UserDTO(req.user),
  });
};

export const login = (req, res) => {
  try {
    const token = generateToken(req.user);
    res.cookie('token', token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });
    res.json({
      status: 'success',
      message: 'Login exitoso',
      token,
      user: new UserDTO(req.user),
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getCurrent = (req, res) => {
  // UserDTO: nunca expone password, tokens de reset, ni campos internos de Mongoose
  res.json({ status: 'success', payload: new UserDTO(req.user) });
};

export const logout = (req, res) => {
  res.clearCookie('token');
  res.json({ status: 'success', message: 'Logout exitoso' });
};

export const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ status: 'error', message: 'Email requerido' });
    await userService.requestPasswordReset(email);
    res.json({ status: 'success', message: 'Correo de recuperación enviado' });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    if (!password) return res.status(400).json({ status: 'error', message: 'Nueva contraseña requerida' });
    await userService.resetPassword(token, password);
    res.json({ status: 'success', message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
