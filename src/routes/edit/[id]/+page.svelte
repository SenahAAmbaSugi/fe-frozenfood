<!-- src/routes/edit/[id]/+page.svelte -->
<script>
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { showToast, setLoading, setError } from '$lib/stores.js';
  import { frozenFoodAPI } from '$lib/api.js';

  let productId;
  let formData = {
    name: '',
    description: '',
    price: '',
    stock: '',
    category: 'ready_meals',
    brand: '',
    weight: '',
    expiry_date: '',
    status: 'active'
  };

  let errors = {};
  let isSubmitting = false;
  let isLoading = true;
  let product = null;

  $: productId = $page.params.id;

  onMount(async () => {
    await loadProduct();
  });

  async function loadProduct() {
    try {
      isLoading = true;
      const response = await frozenFoodAPI.getById(productId);
      
      if (response.success) {
        product = response.data;
        
        // Populate form with existing data
        formData = {
          name: product.name || '',
          description: product.description || '',
          price: product.price?.toString() || '',
          stock: product.stock?.toString() || '',
          category: product.category || 'ready_meals',
          brand: product.brand || '',
          weight: product.weight?.toString() || '',
          expiry_date: product.expiry_date || '',
          status: product.status || 'active'
        };
      } else {
        setError('Product not found');
        setTimeout(() => goto('/'), 2000);
      }
      
    } catch (error) {
      console.error('Failed to load product:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
      setError('Failed to load product: ' + errorMessage);
      setTimeout(() => goto('/'), 2000);
    } finally {
      isLoading = false;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    
    if (isSubmitting) return;
    
    // Reset errors
    errors = {};
    
    // Basic validation
    if (!formData.name.trim()) {
      errors.name = 'Product name is required';
    }
    
    if (!formData.price || parseFloat(formData.price) <= 0) {
      errors.price = 'Valid price is required';
    }
    
    if (!formData.stock || parseInt(formData.stock) < 0) {
      errors.stock = 'Valid stock quantity is required';
    }
    
    if (!formData.weight || parseInt(formData.weight) <= 0) {
      errors.weight = 'Valid weight is required';
    }
    
    if (!formData.expiry_date) {
      errors.expiry_date = 'Expiry date is required';
    }
    
    if (Object.keys(errors).length > 0) {
      showToast('Please fix the validation errors', 'error');
      return;
    }

    try {
      isSubmitting = true;
      setLoading(true);
      
      // Prepare data for API
      const submitData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: parseInt(formData.stock),
        weight: parseInt(formData.weight)
      };
      
      // Remove empty optional fields
      if (!submitData.description?.trim()) delete submitData.description;
      if (!submitData.brand?.trim()) delete submitData.brand;
      
      const response = await frozenFoodAPI.update(productId, submitData);
      
      if (response.success) {
        showToast('Product updated successfully!', 'success');
        setTimeout(() => goto('/'), 1000);
      } else {
        setError('Failed to update product');
      }
      
    } catch (error) {
      console.error('Update error:', error);
      
      if (error.response?.data?.errors) {
        // Handle Laravel validation errors
        const apiErrors = error.response.data.errors;
        errors = {};
        for (const field in apiErrors) {
          errors[field] = Array.isArray(apiErrors[field]) ? apiErrors[field][0] : apiErrors[field];
        }
        showToast('Please fix the validation errors', 'error');
      } else {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
        setError('Failed to update product: ' + errorMessage);
      }
    } finally {
      isSubmitting = false;
      setLoading(false);
    }
  }

  function handleCancel() {
    goto('/');
  }
</script>

<svelte:head>
  <title>Edit Product - {product?.name || 'Loading...'}</title>
</svelte:head>

<div style="max-width: 600px; margin: 0 auto;">
  {#if isLoading}
    <div class="loading-container">
      <div class="spinner"></div>
      <p>Loading product...</p>
    </div>
  {:else if product}
    <h2 style="margin-bottom: 2rem; color: #333;">Edit Product</h2>

    <div class="form-container">
      <form on:submit={handleSubmit}>
        
        <!-- Product Name -->
        <div class="form-group">
          <label class="form-label">
            Product Name *
          </label>
          <input
            type="text"
            bind:value={formData.name}
            class="form-input"
            class:error={errors.name}
            placeholder="Enter product name"
            required
          />
          {#if errors.name}
            <p class="error-message">{errors.name}</p>
          {/if}
        </div>

        <!-- Description -->
        <div class="form-group">
          <label class="form-label">
            Description
          </label>
          <textarea
            bind:value={formData.description}
            rows="3"
            class="form-textarea"
            placeholder="Enter product description"
          ></textarea>
        </div>

        <!-- Price and Stock -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">
              Price (IDR) *
            </label>
            <input
              type="number"
              bind:value={formData.price}
              min="0"
              step="100"
              class="form-input"
              class:error={errors.price}
              placeholder="Enter price"
              required
            />
            {#if errors.price}
              <p class="error-message">{errors.price}</p>
            {/if}
          </div>

          <div class="form-group">
            <label class="form-label">
              Stock Quantity *
            </label>
            <input
              type="number"
              bind:value={formData.stock}
              min="0"
              class="form-input"
              class:error={errors.stock}
              placeholder="Enter stock"
              required
            />
            {#if errors.stock}
              <p class="error-message">{errors.stock}</p>
            {/if}
          </div>
        </div>

        <!-- Category and Brand -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">
              Category *
            </label>
            <select
              bind:value={formData.category}
              class="form-select"
              required
            >
              <option value="meat">Meat & Poultry</option>
              <option value="seafood">Seafood</option>
              <option value="vegetables">Vegetables</option>
              <option value="ready_meals">Ready Meals</option>
              <option value="desserts">Desserts & Ice Cream</option>
              <option value="snacks">Snacks & Appetizers</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">
              Brand
            </label>
            <input
              type="text"
              bind:value={formData.brand}
              class="form-input"
              placeholder="Enter brand name"
            />
          </div>
        </div>

        <!-- Weight and Expiry Date -->
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">
              Weight (grams) *
            </label>
            <input
              type="number"
              bind:value={formData.weight}
              min="1"
              class="form-input"
              class:error={errors.weight}
              placeholder="Enter weight"
              required
            />
            {#if errors.weight}
              <p class="error-message">{errors.weight}</p>
            {/if}
          </div>

          <div class="form-group">
            <label class="form-label">
              Expiry Date *
            </label>
            <input
              type="date"
              bind:value={formData.expiry_date}
              class="form-input"
              class:error={errors.expiry_date}
              required
            />
            {#if errors.expiry_date}
              <p class="error-message">{errors.expiry_date}</p>
            {/if}
          </div>
        </div>

        <!-- Status -->
        <div class="form-group">
          <label class="form-label">
            Status
          </label>
          <select
            bind:value={formData.status}
            class="form-select"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <!-- Form Actions -->
        <div class="form-actions">
          <button
            type="button"
            on:click={handleCancel}
            class="btn btn-secondary"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            class="btn btn-primary"
            class:loading={isSubmitting}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Updating...' : 'Update Product'}
          </button>
        </div>
      </form>
    </div>
  {:else}
    <div class="not-found">
      <h3>Product not found</h3>
      <p>The product you're looking for doesn't exist.</p>
      <a href="/" class="btn btn-primary">
        Back to Products
      </a>
    </div>
  {/if}
</div>

<style>
  .loading-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem;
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

  .form-container {
    background: white;
    padding: 2rem;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }

  .form-group {
    margin-bottom: 1.5rem;
  }

  .form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1.5rem;
  }

  .form-label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: bold;
    color: #333;
  }

  .form-input,
  .form-textarea,
  .form-select {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 1rem;
    transition: border-color 0.2s;
  }

  .form-input:focus,
  .form-textarea:focus,
  .form-select:focus {
    outline: none;
    border-color: #007bff;
  }

  .form-input.error,
  .form-textarea.error,
  .form-select.error {
    border-color: #dc3545;
  }

  .form-textarea {
    resize: vertical;
  }

  .error-message {
    color: #dc3545;
    font-size: 0.875rem;
    margin: 0.25rem 0 0 0;
  }

  .image-preview {
    margin-top: 0.5rem;
  }

  .preview-image {
    width: 100px;
    height: 75px;
    object-fit: cover;
    border-radius: 4px;
    border: 1px solid #ddd;
  }

  .form-actions {
    display: flex;
    gap: 1rem;
    justify-content: flex-end;
    border-top: 1px solid #eee;
    padding-top: 1.5rem;
    margin-top: 2rem;
  }

  .btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 1rem;
    text-decoration: none;
    display: inline-block;
    transition: background-color 0.2s;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-primary {
    background: #007bff;
    color: white;
  }

  .btn-primary:hover:not(:disabled) {
    background: #0056b3;
  }

  .btn-secondary {
    background: #6c757d;
    color: white;
  }

  .btn-secondary:hover:not(:disabled) {
    background: #5a6268;
  }

  .not-found {
    text-align: center;
    padding: 3rem;
    color: #666;
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  }

  .not-found h3 {
    margin: 0 0 1rem 0;
    color: #333;
  }

  .not-found p {
    margin: 0 0 2rem 0;
  }

  @media (max-width: 768px) {
    .form-row {
      grid-template-columns: 1fr;
    }

    .form-actions {
      flex-direction: column;
    }

    .btn {
      width: 100%;
    }
  }
</style>