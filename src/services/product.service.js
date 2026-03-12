import { ProductRepository } from '../repositories/product.repository.js';

const productRepository = new ProductRepository();

export class ProductService {
  async getProducts({ limit = 10, page = 1, sort, query } = {}) {
    const filter = {};
    if (query) {
      if (query === 'available') filter.stock = { $gt: 0 };
      else filter.category = query;
    }

    const sortOption = {};
    if (sort === 'asc') sortOption.price = 1;
    else if (sort === 'desc') sortOption.price = -1;

    const options = { limit: parseInt(limit), page: parseInt(page), sort: sortOption, lean: true };
    return productRepository.getAll(filter, options);
  }

  async getProductById(id) {
    const product = await productRepository.getById(id);
    if (!product) throw new Error(`Producto con id ${id} no encontrado`);
    return product;
  }

  async createProduct(data) {
    return productRepository.create(data);
  }

  async updateProduct(id, data) {
    delete data._id;
    const updated = await productRepository.update(id, data);
    if (!updated) throw new Error(`Producto con id ${id} no encontrado`);
    return updated;
  }

  async deleteProduct(id) {
    const deleted = await productRepository.delete(id);
    if (!deleted) throw new Error(`Producto con id ${id} no encontrado`);
    return deleted;
  }

  async getAllRaw() {
    return productRepository.find();
  }
}
