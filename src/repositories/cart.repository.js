import { CartDAO } from '../dao/mongo/cart.dao.js';

export class CartRepository {
  constructor() {
    this.dao = new CartDAO();
  }

  async create() {
    return this.dao.create();
  }

  async getById(id) {
    return this.dao.getById(id);
  }

  async getByIdPopulated(id) {
    return this.dao.getByIdPopulated(id);
  }

  async update(id, data) {
    return this.dao.update(id, data);
  }

  async save(cart) {
    return this.dao.save(cart);
  }
}
