import { CartModel } from '../../models/cart.model.js';

export class CartDAO {
  async create() {
    return CartModel.create({ products: [] });
  }

  async getById(id) {
    return CartModel.findById(id);
  }

  async getByIdPopulated(id) {
    return CartModel.findById(id).populate('products.product').lean();
  }

  async update(id, data) {
    return CartModel.findByIdAndUpdate(id, data, { new: true });
  }

  async save(cart) {
    return cart.save();
  }
}
