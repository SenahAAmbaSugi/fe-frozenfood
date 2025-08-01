<!-- src/routes/+page.svelte -->
<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { frozenFoods, loading, showToast, setLoading, setError } from '$lib/stores.js';
  import { frozenFoodAPI } from '$lib/api.js';

  let showDeleteModal = false;
  let productToDelete = null;
  let searchQuery = '';
  let selectedCategory = '';
  let selectedStatus = '';


  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'meat', label: 'Meat & Poultry' },
    { value: 'seafood', label: 'Seafood' },
    { value: 'vegetables', label: 'Vegetables' },
    { value: 'ready_meals', label: 'Ready Meals' },
    { value: 'desserts', label: 'Desserts & Ice Cream' },
    { value: 'snacks', label: 'Snacks & Appetizers' }
  ];

 
  $: filteredProducts = $frozenFoods.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (product.brand && product.brand.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const matchesStatus = !selectedStatus || product.status === selectedStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  onMount(async () => {
    await loadProducts();
  });

  async function loadProducts() {
    try {
      setLoading(true);
      const response = await frozenFoodAPI.getAll();
      if (response.success) {
        frozenFoods.set(response.data || []);
      } else {
        setError('Failed to load products');
      }
    } catch (error) {
      console.error('Load products error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      setError('Failed to load products: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(product) {
    goto(`/edit/${product.id}`);
  }

  function handleDelete(product) {
    productToDelete = product;
    showDeleteModal = true;
  }

  async function confirmDelete() {
    if (!productToDelete) return;
    
    try {
      setLoading(true);
      const response = await frozenFoodAPI.delete(productToDelete.id);
      if (response.success) {
        await loadProducts();
        showToast('Product deleted successfully', 'success');
      } else {
        setError('Failed to delete product');
      }
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      setError('Failed to delete product: ' + errorMessage);
    } finally {
      setLoading(false);
      showDeleteModal = false;
      productToDelete = null;
    }
  }

  function cancelDelete() {
    showDeleteModal = false;
    productToDelete = null;
  }

  function clearFilters() {
    searchQuery = '';
    selectedCategory = '';
    selectedStatus = '';
  }

  function formatPrice(price) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(price);
  }

  function formatWeight(weight) {
    return weight >= 1000 ? `${(weight / 1000).toFixed(1)} kg` : `${weight} g`;
  }

  function getCategoryIcon(category) {
    const icons = {
      'meat': '🥩',
      'seafood': '🐟',
      'vegetables': '🥬',
      'ready_meals': '🍱',
      'desserts': '🍨',
      'snacks': '🍿'
    };
    return icons[category] || '📦';
  }
</script>

<svelte:head>
  <title>Frozen Food Products</title>
</svelte:head>

<div class="page-header">
  <h2>Products List</h2>
  <a href="/create" class="btn btn-primary">Add New Product</a>
</div>

<!-- Filters -->
<div class="filters">
  <div class="filter-group">
    <input
      type="text"
      bind:value={searchQuery}
      placeholder="Search products..."
      class="search-input"
    />
  </div>
  
  <div class="filter-group">
    <select bind:value={selectedCategory} class="filter-select">
      {#each categories as category}
        <option value={category.value}>{category.label}</option>
      {/each}
    </select>
  </div>

  <div class="filter-group">
    <select bind:value={selectedStatus} class="filter-select">
      <option value="">All Status</option>
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  </div>

  {#if searchQuery || selectedCategory || selectedStatus}
    <button on:click={clearFilters} class="btn btn-secondary">
      Clear Filters
    </button>
  {/if}
</div>

<!-- Results Info -->
{#if !$loading}
  <div class="results-info">
    <p>
      Showing {filteredProducts.length} of {$frozenFoods.length} products
    </p>
  </div>
{/if}

<!-- Loading -->
{#if $loading}
  <div class="loading-container">
    <div class="spinner"></div>
    <p>Loading products...</p>
  </div>
{/if}

<!-- Products Grid -->
{#if !$loading}
  <div class="products-grid">
    {#each filteredProducts as product (product.id)}
      <div class="product-card">
        <!-- Product Icon -->
        <div class="product-icon">
          <span class="category-icon">{getCategoryIcon(product.category)}</span>
        </div>

        <!-- Product Info -->
        <div class="card-body">
          <h3 class="product-name">{product.name}</h3>
          
          {#if product.brand}
            <p class="brand">Brand: {product.brand}</p>
          {/if}

          {#if product.description}
            <p class="description">{product.description}</p>
          {/if}

          <!-- Product Details -->
          <div class="details">
            <p class="detail-item">
              <strong>Price:</strong> 
              <span class="price">{formatPrice(product.price)}</span>
            </p>
            <p class="detail-item">
              <strong>Stock:</strong> 
              <span class="stock" class:in-stock={product.stock > 0} class:out-of-stock={product.stock === 0}>
                {product.stock} units
              </span>
            </p>
            <p class="detail-item">
              <strong>Weight:</strong> {formatWeight(product.weight)}
            </p>
            <p class="detail-item">
              <strong>Category:</strong> 
              <span class="category-badge">{product.category.replace('_', ' ')}</span>
            </p>
            <p class="detail-item">
              <strong>Expires:</strong> {new Date(product.expiry_date).toLocaleDateString()}
            </p>
            <p class="detail-item">
              <strong>Status:</strong> 
              <span class="status" class:active={product.status === 'active'} class:inactive={product.status === 'inactive'}>
                {product.status}
              </span>
            </p>
          </div>

          <!-- Actions -->
          <div class="actions">
            <button class="btn btn-edit" on:click={() => handleEdit(product)}>
              Edit
            </button>
            <button class="btn btn-delete" on:click={() => handleDelete(product)}>
              Delete
            </button>
          </div>
        </div>
      </div>
    {:else}
      <div class="empty-state">
        {#if $frozenFoods.length === 0}
          <div class="empty-icon">📦</div>
          <h3>No products found</h3>
          <p>Start by adding your first product.</p>
          <a href="/create" class="btn btn-primary">Add First Product</a>
        {:else}
          <div class="empty-icon">🔍</div>
          <h3>No products match your filters</h3>
          <p>Try adjusting your search or filter criteria.</p>
          <button on:click={clearFilters} class="btn btn-secondary">
            Clear Filters
          </button>
        {/if}
      </div>
    {/each}
  </div>
{/if}

<!-- Delete Modal -->
{#if showDeleteModal}
  <div class="modal-backdrop" on:click={cancelDelete}>
    <div class="modal" on:click|stopPropagation>
      <div class="modal-header">
        <h3>Confirm Delete</h3>
        <button class="close-btn" on:click={cancelDelete}>×</button>
      </div>
      
      <div class="modal-body">
        <p>
          Are you sure you want to delete <strong>{productToDelete?.name}</strong>? 
          This action cannot be undone.
        </p>
      </div>
      
      <div class="modal-footer">
        <button class="btn btn-secondary" on:click={cancelDelete}>
          Cancel
        </button>
        <button class="btn btn-danger" on:click={confirmDelete}>
          Delete
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
  }

  .page-header h2 {
    margin: 0;
    color: #333;
  }

  .btn {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
    font-size: 0.9rem;
    transition: background-color 0.2s;
  }

  .btn-primary {
    background: #007bff;
    color: white;
  }

  .btn-primary:hover {
    background: #0056b3;
  }

  .btn-secondary {
    background: #6c757d;
    color: white;
  }

  .btn-secondary:hover {
    background: #5a6268;
  }

  .btn-edit {
    background: #28a745;
    color: white;
  }

  .btn-edit:hover {
    background: #218838;
  }

  .btn-delete {
    background: #dc3545;
    color: white;
  }

  .btn-delete:hover {
    background: #c82333;
  }

  .btn-danger {
    background: #dc3545;
    color: white;
  }

  .btn-danger:hover {
    background: #c82333;
  }

  .filters {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
    padding: 1.5rem;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    flex-wrap: wrap;
    align-items: center;
  }

  .filter-group {
    flex: 1;
    min-width: 200px;
  }

  .search-input,
  .filter-select {
    width: 100%;
    padding: 0.5rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 0.9rem;
  }

  .results-info {
    margin-bottom: 1rem;
    color: #666;
    font-size: 0.9rem;
  }

  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    text-align: center;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 4px solid #f3f3f3;
    border-top: 4px solid #007bff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }

  .products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
  }

  .product-card {
    background: white;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s;
  }

  .product-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0,0,0,0.15);
  }

  .product-icon {
    width: 100%;
    height: 120px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  .category-icon {
    font-size: 3rem;
    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
  }

  .card-body {
    padding: 1.5rem;
  }

  .product-name {
    margin: 0 0 0.5rem 0;
    color: #333;
    font-size: 1.2rem;
    font-weight: 600;
  }

  .brand {
    margin: 0 0 0.5rem 0;
    color: #666;
    font-size: 0.9rem;
  }

  .description {
    margin: 0 0 1rem 0;
    color: #666;
    font-size: 0.9rem;
    line-height: 1.4;
  }

  .details {
    margin-bottom: 1rem;
  }

  .detail-item {
    margin: 0.25rem 0;
    font-size: 0.9rem;
    line-height: 1.3;
  }

  .price {
    color: #007bff;
    font-weight: bold;
  }

  .stock.in-stock {
    color: #28a745;
  }

  .stock.out-of-stock {
    color: #dc3545;
  }

  .category-badge {
    background: #e9ecef;
    color: #495057;
    padding: 0.2rem 0.5rem;
    border-radius: 3px;
    font-size: 0.8rem;
    text-transform: capitalize;
  }

  .status {
    padding: 0.2rem 0.5rem;
    border-radius: 3px;
    font-size: 0.8rem;
    font-weight: 500;
  }

  .status.active {
    background: #d4edda;
    color: #155724;
  }

  .status.inactive {
    background: #f8d7da;
    color: #721c24;
  }

  .actions {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }

  .empty-state {
    grid-column: 1 / -1;
    text-align: center;
    padding: 3rem;
    color: #666;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }

  .empty-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
  }

  .empty-state h3 {
    margin: 0 0 1rem 0;
    color: #333;
  }

  .empty-state p {
    margin: 0 0 1.5rem 0;
  }

  /* Modal Styles */
  .modal-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    animation: fadeIn 0.2s ease-out;
  }

  .modal {
    background: white;
    border-radius: 8px;
    max-width: 500px;
    width: 90%;
    max-height: 90vh;
    overflow: hidden;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    animation: slideIn 0.2s ease-out;
  }

  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.5rem;
    border-bottom: 1px solid #eee;
  }

  .modal-header h3 {
    margin: 0;
    color: #333;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 1.5rem;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background-color 0.2s;
  }

  .close-btn:hover {
    background: #f8f9fa;
  }

  .modal-body {
    padding: 1.5rem;
    color: #666;
    line-height: 1.5;
  }

  .modal-footer {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    padding: 1.5rem;
    border-top: 1px solid #eee;
    background: #f8f9fa;
  }

  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slideIn {
    from { 
      opacity: 0;
      transform: scale(0.9) translateY(-20px); 
    }
    to { 
      opacity: 1;
      transform: scale(1) translateY(0); 
    }
  }

  @media (max-width: 768px) {
    .page-header {
      flex-direction: column;
      align-items: stretch;
      gap: 1rem;
    }

    .filters {
      flex-direction: column;
      align-items: stretch;
    }

    .filter-group {
      min-width: auto;
    }

    .products-grid {
      grid-template-columns: 1fr;
    }
  }
</style>