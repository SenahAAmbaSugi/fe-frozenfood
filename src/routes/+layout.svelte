<!-- src/routes/+layout.svelte -->
<script>
  import { toast } from '$lib/stores.js';

  $: if ($toast.show) {
    setTimeout(() => {
      toast.update(t => ({ ...t, show: false }));
    }, 3000);
  }
</script>

<div style="min-height: 100vh; background: #f5f5f5; font-family: Arial, sans-serif;">
  <!-- Header -->
  <header style="background: white; padding: 1rem; border-bottom: 1px solid #ddd; margin-bottom: 2rem;">
    <div style="max-width: 1200px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center;">
      <h1 style="margin: 0; color: #333;">Frozen Food Manager</h1>
      <nav>
        <a href="/" style="margin-right: 1rem; text-decoration: none; color: #666;">Products</a>
        <a href="/create" style="background: #007bff; color: white; padding: 0.5rem 1rem; text-decoration: none; border-radius: 4px;">Add Product</a>
      </nav>
    </div>
  </header>

  <!-- Main Content -->
  <main style="max-width: 1200px; margin: 0 auto; padding: 0 1rem;">
    <slot />
  </main>

  <!-- Toast Notification -->
  {#if $toast.show}
    <div style="position: fixed; top: 20px; right: 20px; z-index: 1000;">
      <div style="background: {$toast.type === 'success' ? '#d4edda' : '#f8d7da'}; 
                  color: {$toast.type === 'success' ? '#155724' : '#721c24'}; 
                  padding: 1rem; border-radius: 4px; border: 1px solid {$toast.type === 'success' ? '#c3e6cb' : '#f5c6cb'}; 
                  box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        {$toast.message}
        <button 
          on:click={() => toast.update(t => ({ ...t, show: false }))}
          style="background: none; border: none; font-size: 1.2rem; float: right; cursor: pointer; margin-left: 1rem;"
        >×</button>
      </div>
    </div>
  {/if}
</div>