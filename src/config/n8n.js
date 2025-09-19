// n8n Configuration
// Replace this URL with your actual n8n instance webhook URL

export const N8N_CONFIG = {
  // Your n8n webhook URL from the workflow
  // Format: https://your-n8n-instance.com/webhook/ca89814d-888c-4e34-a0c4-52fc8be91695
  WEBHOOK_URL: "https://n8n.srv931715.hstgr.cloud/webhook/ideal-client-avatar",
  
  // Timeout for API calls (in milliseconds) - increased for n8n workflow processing
  TIMEOUT: 120000, // 2 minutes
  
  // Retry configuration
  MAX_RETRIES: 3,
  RETRY_DELAY: 1000,
};

// Helper function to validate webhook URL
export const validateWebhookUrl = (url) => {
  try {
    new URL(url);
    return url.includes('/webhook/');
  } catch {
    return false;
  }
};

// Helper function to get webhook URL with validation
export const getWebhookUrl = () => {
  const url = N8N_CONFIG.WEBHOOK_URL;
  if (!validateWebhookUrl(url)) {
    console.warn('Invalid n8n webhook URL. Please update N8N_CONFIG.WEBHOOK_URL in src/config/n8n.js');
  }
  return url;
};
