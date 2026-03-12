import { UserRepository } from '../repositories/user.repository.js';
import { createHash, isValidPassword } from '../utils/bcrypt.utils.js';
import { sendPasswordResetEmail } from '../config/mailer.config.js';
import { v4 as uuidv4 } from 'uuid';

const userRepository = new UserRepository();

export class UserService {
  async requestPasswordReset(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error('No existe una cuenta con ese correo');

    const token = uuidv4();
    const expires = new Date(Date.now() + 3600000); 

    await userRepository.update(user._id, {
      resetPasswordToken: token,
      resetPasswordExpires: expires,
    });

    await sendPasswordResetEmail(email, token);
    return true;
  }

  async resetPassword(token, newPassword) {
    const user = await userRepository.findByResetToken(token);
    if (!user) throw new Error('Token inválido o expirado');

    
    if (isValidPassword(newPassword, user.password)) {
      throw new Error('La nueva contraseña no puede ser igual a la anterior');
    }

    await userRepository.update(user._id, {
      password: createHash(newPassword),
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    return true;
  }
}
