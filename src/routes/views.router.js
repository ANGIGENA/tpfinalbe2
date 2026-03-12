import { Router } from 'express';
import { ProductService } from '../services/product.service.js';
import { CartService } from '../services/cart.service.js';
import {
  checkAuthView, redirectIfAuthenticated, injectUser,
} from '../middlewares/auth.middleware.js';

const router = Router();
const productService = new ProductService();
const cartService = new CartService();


router.get('/', injectUser, (req, res) => res.redirect('/products'));


router.get('/products', injectUser, async (req, res) => {
  try {
    const result = await productService.getProducts(req.query);
    const { limit = 10, sort, query } = req.query;

    res.render('products', {
      title: 'Productos',
      products: result.docs,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      totalPages: result.totalPages,
      prevLink: result.hasPrevPage
        ? `/products?limit=${limit}&page=${result.prevPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}`
        : null,
      nextLink: result.hasNextPage
        ? `/products?limit=${limit}&page=${result.nextPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}`
        : null,
      sort,
      query,
      user: req.user || null,
      isAdmin: req.user?.role === 'admin',
    });
  } catch (error) {
    res.status(500).render('products', { title: 'Error', error: 'Error al cargar productos', products: [] });
  }
});


router.get('/products/:pid', injectUser, async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.pid);
    res.render('productDetail', {
      title: product.title,
      product: product.toObject ? product.toObject() : product,
      user: req.user || null,
      isAdmin: req.user?.role === 'admin',
    });
  } catch (error) {
    res.status(404).render('productDetail', { title: 'Error', error: error.message });
  }
});


router.get('/carts/:cid', checkAuthView, async (req, res) => {
  try {
    const cart = await cartService.getCartPopulated(req.params.cid);
    const total = cart.products.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    res.render('cart', {
      title: 'Mi Carrito',
      cart,
      products: cart.products,
      total: total.toFixed(2),
      hasProducts: cart.products.length > 0,
      user: req.user,
    });
  } catch (error) {
    res.status(500).render('cart', { title: 'Error', error: error.message });
  }
});


router.get('/realtimeproducts', checkAuthView, async (req, res) => {
  if (req.user?.role !== 'admin') return res.redirect('/products');
  try {
    const products = await productService.getAllRaw();
    res.render('realTimeProducts', { title: 'Productos en Tiempo Real', products, hasProducts: products.length > 0, user: req.user });
  } catch (error) {
    res.status(500).render('realTimeProducts', { title: 'Error', error: error.message, hasProducts: false });
  }
});


router.get('/login', redirectIfAuthenticated, (req, res) =>
  res.render('login', { title: 'Iniciar Sesión' })
);

router.get('/register', redirectIfAuthenticated, (req, res) =>
  res.render('register', { title: 'Registrarse' })
);


router.get('/forgot-password', (req, res) =>
  res.render('forgotPassword', { title: 'Recuperar Contraseña' })
);

router.get('/reset-password/:token', (req, res) =>
  res.render('resetPassword', { title: 'Nueva Contraseña', token: req.params.token })
);

export default router;
