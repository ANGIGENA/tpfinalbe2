const socket = io();

document.getElementById('addProductForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const formData = {
    title: document.getElementById('title').value,
    description: document.getElementById('description').value,
    code: document.getElementById('code').value,
    price: parseFloat(document.getElementById('price').value),
    stock: parseInt(document.getElementById('stock').value),
    category: document.getElementById('category').value,
    status: true,
  };
  socket.emit('addProduct', formData);
  e.target.reset();
});

function deleteProduct(id) {
  if (!confirm('¿Eliminar este producto?')) return;
  socket.emit('deleteProduct', id);
}

socket.on('productAdded', (data) => showNotification(data.message, data.success ? 'success' : 'error'));
socket.on('productDeleted', (data) => showNotification(data.message, data.success ? 'success' : 'error'));
socket.on('productError', (data) => showNotification(data.message, 'error'));

socket.on('updateProducts', (products) => {
  const container = document.getElementById('productsContainer');
  if (!products.length) {
    container.innerHTML = '<div class="alert alert-info"><p>No hay productos. ¡Agrega el primero!</p></div>';
    return;
  }
  let html = '<div class="products-grid">';
  products.forEach((p) => {
    html += `
      <div class="product-card">
        <div class="product-header">
          <h3>${p.title}</h3>
          <span class="badge ${p.status ? 'badge-success' : 'badge-error'}">${p.status ? 'Activo' : 'Inactivo'}</span>
        </div>
        <p class="product-description">${p.description}</p>
        <p><strong>Código:</strong> ${p.code} | <strong>Precio:</strong> $${p.price} | <strong>Stock:</strong> ${p.stock}</p>
        <button class="btn btn-danger" onclick="deleteProduct('${p._id}')">Eliminar</button>
      </div>`;
  });
  html += '</div>';
  container.innerHTML = html;
});

function showNotification(message, type) {
  const n = document.createElement('div');
  n.textContent = message;
  n.style.cssText = `position:fixed;top:20px;right:20px;padding:1rem 2rem;border-radius:8px;color:white;font-weight:500;z-index:1000;${type === 'success' ? 'background:#10b981' : 'background:#ef4444'}`;
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 3000);
}
