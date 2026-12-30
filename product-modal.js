const productModal = document.getElementById('productModal');
const closeProduct = document.getElementById('closeProduct');
const modalAddToCart = document.getElementById('modalAddToCart');
const sizeError = document.getElementById('sizeError');
let currentProduct = null;
let selectedSize = null;

const sizeMap = {
    clothing: ['XS','S','M','L','XL','XXL'],
    shoes: ['41','42','43','44','45'],
    bags: ['One Size'],
    accessories: ['One Size']
};
const descriptions = {
    bags: 'Premium luxury handbag crafted from the finest materials.',
    shoes: 'Handcrafted luxury footwear combining comfort with iconic design.',
    clothing: 'Exquisite piece from the latest collection with premium fabrics.',
    accessories: 'Refined accessory that completes any luxury look.'
};

function openProductModal(product) {
    currentProduct = product;
    selectedSize = null;
    sizeError.classList.remove('show');
    document.getElementById('modalProductImage').src = product.image;
    document.getElementById('modalProductName').textContent = product.name;
    const priceEl = document.getElementById('modalProductPrice');
    if (product.oldPrice && product.oldPrice > product.price) {
        priceEl.innerHTML = `<span class="price-old">$${product.oldPrice.toLocaleString()}</span><span class="price-new">$${product.price.toLocaleString()}</span>`;
    } else {
        priceEl.textContent = `$${product.price.toLocaleString()}`;
    }
    document.getElementById('modalProductDesc').textContent =
        (product.description && product.description.trim()) ? product.description : (descriptions[product.category] || descriptions.accessories);

    const sizeOptions = document.getElementById('sizeOptions');
    const sizes = (product.sizes && product.sizes.length) ? product.sizes : (sizeMap[product.category] || sizeMap.accessories);
    sizeOptions.innerHTML = sizes.map(s => `<button class="size-btn" data-size="${s}">${s}</button>`).join('');
    sizeOptions.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            sizeOptions.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedSize = btn.getAttribute('data-size');
            sizeError.classList.remove('show');
        });
    });
    productModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}
function closeProductModal() {
    productModal.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentProduct = null; selectedSize = null;
}
if (modalAddToCart) modalAddToCart.addEventListener('click', () => {
    if (!selectedSize) { sizeError.classList.add('show'); return; }
    addToCart({ ...currentProduct, size: selectedSize });
    closeProductModal();
});
if (closeProduct) closeProduct.addEventListener('click', closeProductModal);
if (productModal) productModal.addEventListener('click', e => { if (e.target === productModal) closeProductModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && productModal && productModal.style.display === 'flex') closeProductModal(); });
window.openProductModal = openProductModal;