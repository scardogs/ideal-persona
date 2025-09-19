# n8n Backend Integration Setup

This document explains how to set up the n8n backend integration for the Ideal Client Avatar Generator.

## Prerequisites

1. An n8n instance running (self-hosted or cloud)
2. The n8n workflow with the Value Proposition node configured
3. Google Gemini API credentials set up in n8n

## Setup Steps

### 1. Configure n8n Webhook URL

1. Open `src/config/n8n.js`
2. The webhook URL is already configured:
   ```javascript
   WEBHOOK_URL: "https://n8n.srv931715.hstgr.cloud/webhook/ideal-client-avatar"
   ```

### 2. n8n Workflow Configuration

Your n8n workflow should include:

1. **Webhook Node** (Path: `ideal-client-avatar`)
   - Method: POST
   - Response Mode: Response Node

2. **Value Proposition Node** (LangChain Agent)
   - Uses Google Gemini Chat Model
   - Prompt: The value proposition generation prompt
   - Input: Product, niche, Audience from webhook

3. **Ideal Client Avatar Node** (LangChain Agent)
   - Uses Google Gemini Chat Model with Structured Output Parser
   - Generates 5 detailed client avatars
   - Returns structured JSON with demographics, psychographics, behaviors, and pain points

4. **Google Docs Integration**
   - Creates separate documents for each client avatar
   - Updates documents with generated content

### 3. Expected Data Flow

The frontend sends this data to your n8n webhook:
```json
{
  "Product": "Business coaching",
  "niche": "Healthcare",
  "Audience": "Healthcare professionals",
  "question": "Generate a value proposition"
}
```

Your n8n workflow should return:
```json
{
  "client_avatars": [
    {
      "client_avatar_1": {
        "demographics": "Female, 35-45 years old, healthcare professional",
        "psychographics": "Values work-life balance, seeks career growth",
        "behaviors": "Active on LinkedIn, attends professional conferences",
        "pain_points": "Burnout, lack of career advancement opportunities"
      }
    }
  ],
  "valueProposition": "I am a business coach who helps healthcare professionals..."
}
```

### 4. Testing the Integration

1. Start your React app: `npm start`
2. Navigate to the "Define Your Ideal Client" step
3. Fill in the required fields:
   - Product/Service
   - Niche/Industry  
   - Target Audience
4. Click "Generate Ideal Client Avatars"
5. Check the browser console for any errors
6. Verify the AI response appears in the UI with:
   - Value Proposition
   - 5 detailed client avatars
   - Expandable details section

### 5. Troubleshooting

**Common Issues:**

1. **CORS Errors**: Make sure your n8n instance allows CORS requests from your React app domain
2. **Webhook Not Found**: Verify the webhook URL is correct and the workflow is active
3. **API Timeout**: Check if your n8n instance is running and accessible
4. **Invalid Response Format**: Ensure your n8n workflow returns the expected JSON format

**Debug Steps:**

1. Check browser developer tools Network tab for failed requests
2. Verify n8n workflow execution logs
3. Test the webhook directly using a tool like Postman
4. Check n8n instance logs for errors

### 6. Security Considerations

- Use HTTPS for your n8n webhook URL
- Consider adding authentication if needed
- Validate input data in your n8n workflow
- Set appropriate CORS policies

## API Reference

### Webhook Endpoint
- **URL**: `POST /webhook/ideal-client-avatar`
- **Content-Type**: `application/json`

### Request Body
```json
{
  "Product": "string",
  "niche": "string", 
  "Audience": "string",
  "question": "string (optional)"
}
```

### Response Body
```json
{
  "client_avatars": [
    {
      "client_avatar_1": {
        "demographics": "string",
        "psychographics": "string", 
        "behaviors": "string",
        "pain_points": "string"
      }
    }
  ],
  "valueProposition": "string (contains the generated value proposition)"
}
```
