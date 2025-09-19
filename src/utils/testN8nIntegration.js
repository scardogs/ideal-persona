// Test utility for n8n integration
import idealClientAvatarService from '../services/idealClientAvatarService';

/**
 * Test the n8n webhook integration
 * This is a utility function to test the connection and response format
 */
export const testN8nIntegration = async () => {
  console.log('🧪 Testing n8n integration...');
  
  const testData = {
    Product: "Business coaching",
    niche: "Healthcare",
    Audience: "Healthcare professionals",
    question: "Generate ideal client avatars"
  };

  try {
    console.log('📤 Sending test data:', testData);
    
    const result = await idealClientAvatarService.generateIdealClientAvatars(testData);
    
    console.log('✅ Test successful!');
    console.log('📥 Parsed Result:', result);
    console.log('📥 Raw Response Structure:', {
      isArray: Array.isArray(result.rawResponse),
      responseType: typeof result.rawResponse,
      responseKeys: result.rawResponse ? Object.keys(result.rawResponse) : 'N/A',
      firstItemKeys: Array.isArray(result.rawResponse) && result.rawResponse[0] ? Object.keys(result.rawResponse[0]) : 'N/A'
    });
    
    return {
      success: true,
      result: result
    };
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Validate webhook URL configuration
 */
export const validateConfiguration = () => {
  console.log('🔧 Validating configuration...');
  
  const isValid = idealClientAvatarService.validateWebhookUrl();
  
  if (isValid) {
    console.log('✅ Webhook URL is valid');
  } else {
    console.log('❌ Webhook URL is invalid');
  }
  
  return isValid;
};

/**
 * Simple webhook test - just test the connection
 */
export const testWebhookConnection = async () => {
  console.log('🧪 Testing webhook connection...');
  
  const testData = {
    Product: "Test Product",
    niche: "Test Niche",
    Audience: "Test Audience",
    question: "Test connection"
  };

  try {
    console.log('📤 Sending test data:', testData);
    
    const response = await fetch('https://n8n.srv931715.hstgr.cloud/webhook/ideal-client-avatar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    console.log('📥 Response status:', response.status, response.statusText);
    console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Connection successful! Response:', data);
      return { success: true, data };
    } else {
      const errorText = await response.text();
      console.error('❌ Connection failed:', errorText);
      return { success: false, error: errorText };
    }
    
  } catch (error) {
    console.error('❌ Connection test failed:', error);
    return { success: false, error: error.message };
  }
};

// Export for use in browser console or testing
if (typeof window !== 'undefined') {
  window.testN8nIntegration = testN8nIntegration;
  window.validateConfiguration = validateConfiguration;
  window.testWebhookConnection = testWebhookConnection;
}
