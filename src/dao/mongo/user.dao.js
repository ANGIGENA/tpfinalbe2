import { UserModel } from '../../models/user.model.js';

export class UserDAO {
  async findByEmail(email) {
    return UserModel.findOne({ email });
  }

  async findByEmailWithCart(email) {
    return UserModel.findOne({ email }).populate('cart');
  }

  async findById(id) {
    return UserModel.findById(id);
  }

  async findByIdWithCart(id) {
    return UserModel.findById(id).populate('cart');
  }

  async create(data) {
    return UserModel.create(data);
  }

  async update(id, data) {
    return UserModel.findByIdAndUpdate(id, data, { new: true });
  }

  async findByResetToken(token) {
    return UserModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
  }
}
