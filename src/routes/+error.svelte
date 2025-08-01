<!-- src/routes/+error.svelte -->
<script>
  import { page } from '$app/stores';
  import { goto } from '$app/navigation';

  $: error = $page.error;
  $: status = $page.status;

  function handleGoHome() {
    goto('/');
  }

  function handleGoBack() {
    history.back();
  }

  function getErrorMessage(status, error) {
    switch (status) {
      case 404:
        return 'Page not found';
      case 500:
        return 'Internal server error';
      case 403:
        return 'Access forbidden';
      default:
        return error?.message || 'Something went wrong';
    }
  }

  function getErrorDescription(status) {
    switch (status) {
      case 404:
        return 'The page you are looking for does not exist.';
      case 500:
        return 'We are experiencing technical difficulties. Please try again later.';
      case 403:
        return 'You do not have permission to access this resource.';
      default:
        return 'An unexpected error occurred. Please try again.';
    }
  }
</script>

<svelte:head>
  <title>Error {status} - Frozen Food Manager</title>
</svelte:head>

<div class="error-container">
  <div class="error-content">
    <div class="error-icon">
      {#if status === 404}
        🔍
      {:else if status === 500}
        ⚠️
      {:else if status === 403}
        🚫
      {:else}
        ❌
      {/if}
    </div>
    
    <h1 class="error-status">Error {status}</h1>
    <h2 class="error-title">{getErrorMessage(status, error)}</h2>
    <p class="error-description">{getErrorDescription(status)}</p>
    
    {#if error?.message && error.message !== getErrorMessage(status, error)}
      <div class="error-details">
        <p><strong>Details:</strong> {error.message}</p>
      </div>
    {/if}
    
    <div class="error-actions">
      <button on:click={handleGoHome} class="btn btn-primary">
        Go to Home
      </button>
      <button on:click={handleGoBack} class="btn btn-secondary">
        Go Back
      </button>
    </div>
  </div>
</div>

<style>
  .error-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    background: #f8f9fa;
  }

  .error-content {
    text-align: center;
    max-width: 500px;
    width: 100%;
    background: white;
    padding: 3rem 2rem;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  }

  .error-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
  }

  .error-status {
    font-size: 2.5rem;
    font-weight: bold;
    color: #dc3545;
    margin: 0 0 0.5rem 0;
  }

  .error-title {
    font-size: 1.5rem;
    color: #333;
    margin: 0 0 1rem 0;
  }

  .error-description {
    color: #666;
    line-height: 1.5;
    margin: 0 0 1.5rem 0;
  }

  .error-details {
    background: #f8f9fa;
    border: 1px solid #dee2e6;
    border-radius: 4px;
    padding: 1rem;
    margin: 1.5rem 0;
    text-align: left;
  }

  .error-details p {
    margin: 0;
    color: #666;
    font-size: 0.9rem;
  }

  .error-actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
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

  @media (max-width: 480px) {
    .error-container {
      padding: 1rem;
    }

    .error-content {
      padding: 2rem 1rem;
    }

    .error-actions {
      flex-direction: column;
    }

    .btn {
      width: 100%;
    }
  }
</style>