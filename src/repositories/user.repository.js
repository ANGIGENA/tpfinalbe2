import { UserDAO } from '../dao/mongo/user.dao.js';

export class UserRepository {
  constructor() {
    this.dao = new UserDAO();
  }

  async findByEmail(email) {
    return this.dao.findByEmail(email);
  }

  async findByEmailWithCart(email) {
    return this.dao.findByEmailWithCart(email);
  }

  async findById(id) {
    return this.dao.findById(id);
  }

  async findByIdWithCart(id) {
    return this.dao.findByIdWithCart(id);
  }

  async create(data) {
    return this.dao.create(data);
  }

  async update(id, data) {
    return this.dao.update(id, data);
  }

  async findByResetToken(token) {
    return this.dao.findByResetToken(token);
  }
}
