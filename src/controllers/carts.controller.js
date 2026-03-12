import { CartService } from '../services/cart.service.js';
import { sendPurchaseConfirmationEmail } from '../config/mailer.config.js';

const cartService = new CartService();

export const createCart = async (req, res) => {
  try {
    const cart = await cartService.createCart();
    res.status(201).json({ status: 'success', message: 'Carrito creado', payload: cart });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getCart = async (req, res) => {
  try {
    const cart = await cartService.getCartPopulated(req.params.cid);
    res.json({ status: 'success', payload: cart });
  } catch (error) {
    res.status(404).json({ status: 'error', message: error.message });
  }
};

export const addProduct = async (req, res) => {
  try {
    const cart = await cartService.addProduct(req.params.cid, req.params.pid);
    res.json({ status: 'success', message: 'Producto agregado al carrito', payload: cart });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const removeProduct = async (req, res) => {
  try {
    const cart = await cartService.removeProduct(req.params.cid, req.params.pid);
    res.json({ status: 'success', message: 'Producto eliminado del carrito', payload: cart });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const updateCart = async (req, res) => {
  try {
    const { products } = req.body;
    if (!Array.isArray(products))
      return res.status(400).json({ status: 'error', message: 'products debe ser un arreglo' });
    const cart = await cartService.updateCart(req.params.cid, products);
    res.json({ status: 'success', message: 'Carrito actualizado', payload: cart });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const updateProductQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1)
      return res.status(400).json({ status: 'error', message: 'Cantidad inválida' });
    const cart = await cartService.updateProductQuantity(req.params.cid, req.params.pid, quantity);
    res.json({ status: 'success', message: 'Cantidad actualizada', payload: cart });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    const cart = await cartService.clearCart(req.params.cid);
    res.json({ status: 'success', message: 'Carrito vaciado', payload: cart });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const purchaseCart = async (req, res) => {
  try {
    const { cid } = req.params;
    const purchaserEmail = req.user.email;

    const { ticket, failedProducts } = await cartService.purchase(cid, purchaserEmail);

    
    if (ticket) {
      try {
        await sendPurchaseConfirmationEmail(purchaserEmail, ticket);
      } catch (mailErr) {
        console.error('Error al enviar email de confirmación:', mailErr.message);
      }
    }

    res.json({
      status: 'success',
      payload: {
        ticket: ticket || null,
        failedProducts: failedProducts.length > 0 ? failedProducts : [],
        message: ticket
          ? failedProducts.length > 0
            ? 'Compra parcial: algunos productos no tenían stock suficiente'
            : 'Compra realizada con éxito'
          : 'No se pudo procesar la compra: ningún producto tenía stock suficiente',
      },
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
