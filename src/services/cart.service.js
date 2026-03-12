import { CartRepository } from '../repositories/cart.repository.js';
import { ProductRepository } from '../repositories/product.repository.js';
import { TicketRepository } from '../repositories/ticket.repository.js';

const cartRepository = new CartRepository();
const productRepository = new ProductRepository();
const ticketRepository = new TicketRepository();

export class CartService {
  async createCart() {
    return cartRepository.create();
  }

  async getCartById(id) {
    const cart = await cartRepository.getById(id);
    if (!cart) throw new Error(`Carrito con id ${id} no encontrado`);
    return cart;
  }

  async getCartPopulated(id) {
    const cart = await cartRepository.getByIdPopulated(id);
    if (!cart) throw new Error(`Carrito con id ${id} no encontrado`);
    return cart;
  }

  async addProduct(cartId, productId) {
    const product = await productRepository.getById(productId);
    if (!product) throw new Error(`Producto con id ${productId} no encontrado`);

    const cart = await cartRepository.getById(cartId);
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

    const productIndex = cart.products.findIndex(
      (item) => item.product.toString() === productId
    );

    if (productIndex !== -1) {
      cart.products[productIndex].quantity += 1;
    } else {
      cart.products.push({ product: productId, quantity: 1 });
    }

    await cartRepository.save(cart);
    return cartRepository.getByIdPopulated(cartId);
  }

  async removeProduct(cartId, productId) {
    const cart = await cartRepository.getById(cartId);
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

    cart.products = cart.products.filter(
      (item) => item.product.toString() !== productId
    );

    await cartRepository.save(cart);
    return cartRepository.getByIdPopulated(cartId);
  }

  async updateCart(cartId, products) {
    const cart = await cartRepository.update(cartId, { products });
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);
    return cartRepository.getByIdPopulated(cartId);
  }

  async updateProductQuantity(cartId, productId, quantity) {
    const cart = await cartRepository.getById(cartId);
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);

    const productIndex = cart.products.findIndex(
      (item) => item.product.toString() === productId
    );

    if (productIndex === -1) throw new Error(`Producto ${productId} no encontrado en el carrito`);
    cart.products[productIndex].quantity = quantity;

    await cartRepository.save(cart);
    return cartRepository.getByIdPopulated(cartId);
  }

  async clearCart(cartId) {
    const cart = await cartRepository.update(cartId, { products: [] });
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);
    return cart;
  }

  
  async purchase(cartId, purchaserEmail) {
    const cart = await cartRepository.getByIdPopulated(cartId);
    if (!cart) throw new Error(`Carrito con id ${cartId} no encontrado`);
    if (cart.products.length === 0) throw new Error('El carrito está vacío');

    const purchasedProducts = [];
    const failedProducts = []; 
    let totalAmount = 0;

    for (const item of cart.products) {
      
      const product = item.product;

      if (!product) {
        
        failedProducts.push(item.product._id); 
        continue;
      }

      if (product.stock >= item.quantity) {
        
        await productRepository.update(product._id, {
          stock: product.stock - item.quantity,
        });

        purchasedProducts.push({
          product: product._id,
          quantity: item.quantity,
          price: product.price,
        });
        totalAmount += product.price * item.quantity;
      } else {
        
        failedProducts.push(product._id);
      }
    }

    
    let ticket = null;
    if (purchasedProducts.length > 0) {
      ticket = await ticketRepository.create({
        amount: totalAmount,
        purchaser: purchaserEmail,
        products: purchasedProducts,
      });
    }

    
    const remainingProducts = cart.products
      .filter((item) =>
        failedProducts.some((fid) => fid.toString() === item.product._id.toString())
      )
      .map((item) => ({ product: item.product._id, quantity: item.quantity }));

    await cartRepository.update(cartId, { products: remainingProducts });

    return { ticket, failedProducts };
  }
}
