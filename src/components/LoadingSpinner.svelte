<!-- src/lib/components/LoadingSpinner.svelte -->
<script>
  export let message = 'Loading...';
</script>

<div class="spinner-container">
  <div class="spinner"></div>
  <p class="message">{message}</p>
</div>

<style>
  .spinner-container {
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
  }

  .message {
    margin-top: 1rem;
    color: #666;
    font-size: 1rem;
  }

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
</style>