import { Router } from 'express';
import { current, adminOnly } from '../middlewares/auth.middleware.js';
import {
  getProducts, getProductById, createProduct,
  updateProduct, deleteProduct,
} from '../controllers/products.controller.js';

const router = Router();


router.get('/', getProducts);
router.get('/:pid', getProductById);


router.post('/', current, adminOnly, createProduct);
router.put('/:pid', current, adminOnly, updateProduct);
router.delete('/:pid', current, adminOnly, deleteProduct);

export default router;
