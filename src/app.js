import express from 'express';
import { create } from 'express-handlebars';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import dotenv from 'dotenv';

import { connectDB } from './config/database.js';
import { initializePassport } from './config/passport.config.js';

import productsRouter from './routes/products.router.js';
import cartsRouter from './routes/carts.router.js';
import viewsRouter from './routes/views.router.js';
import sessionsRouter from './routes/sessions.router.js';

import { ProductService } from './services/product.service.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;
const productService = new ProductService();

connectDB();
initializePassport();

const hbs = create({
  extname: '.handlebars',
  defaultLayout: 'main',
  layoutsDir: `${__dirname}/views/layouts`,
  helpers: {
    multiply: (a, b) => a * b,
    eq: (a, b) => a === b,
    or: (a, b) => a || b,
    not: (a) => !a,
  },
});

app.engine('handlebars', hbs.engine);
app.set('view engine', 'handlebars');
app.set('views', `${__dirname}/views`);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(`${__dirname}/public`));
app.use(cookieParser());
app.use(passport.initialize());


app.use('/api/products', productsRouter);
app.use('/api/carts', cartsRouter);
app.use('/api/sessions', sessionsRouter);


app.use('/', viewsRouter);

app.get('/api', (req, res) => {
  res.json({
    message: 'API E-commerce - Entrega Final',
    version: '4.0.0',
    endpoints: {
      sessions: {
        register: 'POST /api/sessions/register',
        login: 'POST /api/sessions/login',
        current: 'GET /api/sessions/current (JWT)',
        logout: 'POST /api/sessions/logout',
        forgotPassword: 'POST /api/sessions/forgot-password',
        resetPassword: 'POST /api/sessions/reset-password/:token',
      },
      products: {
        list: 'GET /api/products',
        detail: 'GET /api/products/:pid',
        create: 'POST /api/products [ADMIN]',
        update: 'PUT /api/products/:pid [ADMIN]',
        delete: 'DELETE /api/products/:pid [ADMIN]',
      },
      carts: {
        create: 'POST /api/carts',
        get: 'GET /api/carts/:cid',
        addProduct: 'POST /api/carts/:cid/product/:pid [USER]',
        removeProduct: 'DELETE /api/carts/:cid/products/:pid',
        update: 'PUT /api/carts/:cid',
        updateQty: 'PUT /api/carts/:cid/products/:pid',
        clear: 'DELETE /api/carts/:cid',
        purchase: 'POST /api/carts/:cid/purchase [USER]',
      },
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Ruta no encontrada' });
});

const httpServer = app.listen(PORT, () => {
  console.log(`\nServidor en http://localhost:${PORT}`);
  console.log(`Documentación API: http://localhost:${PORT}/api\n`);
});

const io = new Server(httpServer);
app.set('io', io);

io.on('connection', (socket) => {
  console.log('Cliente WebSocket conectado:', socket.id);

  productService.getAllRaw().then((products) => socket.emit('updateProducts', products));

  socket.on('addProduct', async (productData) => {
    try {
      await productService.createProduct(productData);
      const products = await productService.getAllRaw();
      io.emit('updateProducts', products);
      socket.emit('productAdded', { success: true, message: 'Producto agregado' });
    } catch (error) {
      socket.emit('productError', { success: false, message: error.message });
    }
  });

  socket.on('deleteProduct', async (productId) => {
    try {
      await productService.deleteProduct(productId);
      const products = await productService.getAllRaw();
      io.emit('updateProducts', products);
      socket.emit('productDeleted', { success: true, message: 'Producto eliminado' });
    } catch (error) {
      socket.emit('productError', { success: false, message: error.message });
    }
  });

  socket.on('disconnect', () => console.log('Cliente WebSocket desconectado:', socket.id));
});

export default app;
