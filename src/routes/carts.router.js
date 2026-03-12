import { Router } from 'express';
import { current, userOnly } from '../middlewares/auth.middleware.js';
import {
  createCart, getCart, addProduct, removeProduct,
  updateCart, updateProductQuantity, clearCart, purchaseCart,
} from '../controllers/carts.controller.js';

const router = Router();

router.post('/', current, createCart);
router.get('/:cid', current, getCart);


router.post('/:cid/product/:pid', current, userOnly, addProduct);
router.post('/:cid/purchase', current, userOnly, purchaseCart);

router.delete('/:cid/products/:pid', current, removeProduct);
router.put('/:cid', current, updateCart);
router.put('/:cid/products/:pid', current, updateProductQuantity);
router.delete('/:cid', current, clearCart);

export default router;
