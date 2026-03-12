import { ProductService } from '../services/product.service.js';

const productService = new ProductService();

export const getProducts = async (req, res) => {
  try {
    const result = await productService.getProducts(req.query);
    const { limit, sort, query } = req.query;

    res.json({
      status: 'success',
      payload: result.docs,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.hasPrevPage
        ? `/api/products?limit=${limit}&page=${result.prevPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}`
        : null,
      nextLink: result.hasNextPage
        ? `/api/products?limit=${limit}&page=${result.nextPage}${sort ? `&sort=${sort}` : ''}${query ? `&query=${query}` : ''}`
        : null,
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.pid);
    res.json({ status: 'success', payload: product });
  } catch (error) {
    res.status(404).json({ status: 'error', message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const productData = { ...req.body };
    
    if (req.user) productData.owner = req.user.role === 'admin' ? 'admin' : req.user.email;
    const product = await productService.createProduct(productData);

    const io = req.app.get('io');
    const products = await productService.getAllRaw();
    io.emit('updateProducts', products);

    res.status(201).json({ status: 'success', message: 'Producto creado exitosamente', payload: product });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await productService.updateProduct(req.params.pid, req.body);
    const io = req.app.get('io');
    const products = await productService.getAllRaw();
    io.emit('updateProducts', products);
    res.json({ status: 'success', message: 'Producto actualizado', payload: product });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await productService.deleteProduct(req.params.pid);
    const io = req.app.get('io');
    const products = await productService.getAllRaw();
    io.emit('updateProducts', products);
    res.json({ status: 'success', message: 'Producto eliminado', payload: product });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
