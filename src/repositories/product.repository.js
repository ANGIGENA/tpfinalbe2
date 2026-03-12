import { ProductDAO } from '../dao/mongo/product.dao.js';

export class ProductRepository {
  constructor() {
    this.dao = new ProductDAO();
  }

  async getAll(filter, options) {
    return this.dao.getAll(filter, options);
  }

  async getById(id) {
    return this.dao.getById(id);
  }

  async create(data) {
    return this.dao.create(data);
  }

  async update(id, data) {
    return this.dao.update(id, data);
  }

  async delete(id) {
    return this.dao.delete(id);
  }

  async find(filter) {
    return this.dao.find(filter);
  }
}
