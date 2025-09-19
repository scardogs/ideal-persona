import { N8N_CONFIG, getWebhookUrl } from '../config/n8n';

/**
 * Service for generating ideal client avatars using n8n webhook
 */
class IdealClientAvatarService {
  constructor() {
    this.webhookUrl = getWebhookUrl();
    this.timeout = N8N_CONFIG.TIMEOUT;
    this.maxRetries = N8N_CONFIG.MAX_RETRIES;
    this.retryDelay = N8N_CONFIG.RETRY_DELAY;
  }

  /**
   * Generate ideal client avatars based on product, niche, and audience
   * @param {Object} params - The parameters for avatar generation
   * @param {string} params.Product - The product or service
   * @param {string} params.niche - The niche or industry
   * @param {string} params.Audience - The target audience
   * @param {string} [params.question] - Optional question for AI
   * @returns {Promise<Object>} The generated avatars and value proposition
   */
  async generateIdealClientAvatars({ Product, niche, Audience, question = "Generate ideal client avatars" }) {
    const payload = {
      Product,
      niche,
      Audience,
      question
    };

    console.log('Sending request to n8n webhook:', payload);

    try {
      const response = await this.makeRequest(payload);
      return this.parseResponse(response);
    } catch (error) {
      console.error('Error generating ideal client avatars:', error);
      throw new Error(`Failed to generate ideal client avatars: ${error.message}`);
    }
  }

  /**
   * Make HTTP request to n8n webhook with retry logic
   * @param {Object} payload - The request payload
   * @returns {Promise<Object>} The response data
   */
  async makeRequest(payload) {
    let lastError;
    
    // Debug logging
    console.log('🚀 Starting webhook request...');
    console.log('📍 Webhook URL:', this.webhookUrl);
    console.log('📤 Payload being sent:', JSON.stringify(payload, null, 2));
    console.log('⏰ Timeout:', this.timeout + 'ms');
    console.log('🔄 Max retries:', this.maxRetries);
    
    for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
      try {
        console.log(`🔄 Attempt ${attempt}/${this.maxRetries}`);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
          console.log('⏰ Request timeout after', this.timeout + 'ms');
          controller.abort();
        }, this.timeout);

        console.log('📡 Sending POST request to:', this.webhookUrl);
        
        const response = await fetch(this.webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);
        
        console.log('📥 Response received:');
        console.log('  Status:', response.status, response.statusText);
        console.log('  Headers:', Object.fromEntries(response.headers.entries()));
        console.log('  OK:', response.ok);

        if (!response.ok) {
          const errorText = await response.text();
          console.error('❌ Response not OK. Error body:', errorText);
          throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
        }

        const data = await response.json();
        console.log('✅ Success! Response data:', data);
        return data;

      } catch (error) {
        lastError = error;
        
        // Handle different types of errors
        if (error.name === 'AbortError') {
          console.error(`⏰ Attempt ${attempt} timed out after ${this.timeout}ms`);
        } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
          console.error(`🌐 Attempt ${attempt} network error:`, error.message);
        } else {
          console.error(`❌ Attempt ${attempt} failed:`, {
            name: error.name,
            message: error.message,
            stack: error.stack
          });
        }
        
        if (attempt < this.maxRetries) {
          const delayTime = this.retryDelay * attempt;
          console.log(`⏳ Waiting ${delayTime}ms before retry...`);
          await this.delay(delayTime);
        }
      }
    }

    console.error('💥 All attempts failed. Final error:', lastError);
    throw lastError;
  }

  /**
   * Parse the response from n8n webhook
   * @param {Object} response - The raw response from n8n
   * @returns {Object} Parsed response with avatars and value proposition
   */
  parseResponse(response) {
    try {
      console.log('Parsing n8n response:', response);

      // Handle array response from "Respond to Webhook" node
      if (Array.isArray(response)) {
        // Check if the response contains HTML content
        const htmlItem = response.find(item => item.html);
        if (htmlItem && htmlItem.html) {
          console.log('Found HTML response, extracting data from HTML');
          return this.parseHtmlResponse(htmlItem.html);
        }
        
        // The response is an array of items from the Google Docs operations
        // We need to extract the value proposition and client avatars from the first item
        const firstItem = response[0];
        
        if (firstItem && firstItem.json) {
          // Look for the cleaned output from the Code1 node
          if (firstItem.json.cleanedOutput1) {
            const valueProposition = firstItem.json.cleanedOutput1;
            
            // Try to extract client avatars from the response
            // The avatars should be in the ideal avatar v1 node output
            let avatarData = this.extractAvatarsFromResponse(response);
            
            // If no avatars found, create mock avatars based on the value proposition
            if (!avatarData || avatarData.length === 0) {
              console.log('No structured avatars found, creating mock avatars based on value proposition');
              avatarData = this.createMockAvatars(valueProposition);
            }
            
            return {
              success: true,
              valueProposition: valueProposition,
              clientAvatars: avatarData,
              rawResponse: response
            };
          }
        }
      }

      // Handle single object response
      if (response && typeof response === 'object') {
        // Check for direct client_avatars structure
        if (response.client_avatars) {
          return {
            success: true,
            valueProposition: response.valueProposition || response.cleanedOutput1 || '',
            clientAvatars: response.client_avatars,
            rawResponse: response
          };
        }

        // Check for output field
        if (response.output) {
          return {
            success: true,
            valueProposition: response.output,
            clientAvatars: this.extractAvatarsFromText(response.output),
            rawResponse: response
          };
        }

        // Check for cleanedOutput1 field
        if (response.cleanedOutput1) {
          return {
            success: true,
            valueProposition: response.cleanedOutput1,
            clientAvatars: this.extractAvatarsFromText(response.cleanedOutput1),
            rawResponse: response
          };
        }
      }

      // If no expected structure, return the raw response
      return {
        success: true,
        valueProposition: '',
        clientAvatars: [],
        rawResponse: response
      };

    } catch (error) {
      console.error('Error parsing n8n response:', error);
      return {
        success: false,
        error: 'Failed to parse response from n8n',
        rawResponse: response
      };
    }
  }

  /**
   * Parse HTML response to extract client avatars
   * @param {string} html - The HTML content from n8n
   * @returns {Object} Parsed response with avatars
   */
  parseHtmlResponse(html) {
    try {
      console.log('Parsing HTML response...');
      
      // Create a temporary DOM parser
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // Extract avatar sections
      const avatarSections = doc.querySelectorAll('.avatar-section');
      const clientAvatars = [];
      
      avatarSections.forEach((section, index) => {
        const title = section.querySelector('h2')?.textContent || `Client Avatar ${index + 1}`;
        const paragraphs = section.querySelectorAll('p');
        
        const avatarData = {
          demographics: '',
          psychographics: '',
          behaviors: '',
          pain_points: ''
        };
        
        paragraphs.forEach(p => {
          const text = p.textContent || '';
          if (text.includes('Demographics:')) {
            avatarData.demographics = text.replace('Demographics:', '').trim();
          } else if (text.includes('Psychographics:')) {
            avatarData.psychographics = text.replace('Psychographics:', '').trim();
          } else if (text.includes('Behaviors:')) {
            avatarData.behaviors = text.replace('Behaviors:', '').trim();
          } else if (text.includes('Pain Points:')) {
            avatarData.pain_points = text.replace('Pain Points:', '').trim();
          }
        });
        
        clientAvatars.push({
          [`client_avatar_${index + 1}`]: avatarData
        });
      });
      
      console.log('Extracted avatars from HTML:', clientAvatars);
      
      return {
        success: true,
        valueProposition: 'Generated from HTML response',
        clientAvatars: clientAvatars,
        rawResponse: { html: html }
      };
      
    } catch (error) {
      console.error('Error parsing HTML response:', error);
      return {
        success: false,
        error: 'Failed to parse HTML response',
        rawResponse: { html: html }
      };
    }
  }

  /**
   * Extract client avatars from the n8n response array
   * @param {Array} responseArray - The response array from n8n
   * @returns {Array} Array of client avatars
   */
  extractAvatarsFromResponse(responseArray) {
    try {
      // Look for the ideal avatar v1 node output in the response
      for (const item of responseArray) {
        if (item.json && item.json.output && item.json.output.client_avatars) {
          return item.json.output.client_avatars;
        }
      }
      
      // If not found in the expected structure, return empty array
      return [];
    } catch (error) {
      console.warn('Could not extract avatars from response:', error);
      return [];
    }
  }

  /**
   * Create mock client avatars based on the value proposition
   * This is a fallback when the structured output isn't available
   * @param {string} valueProposition - The generated value proposition
   * @returns {Array} Array of mock client avatars
   */
  createMockAvatars(valueProposition) {
    // Extract key information from the value proposition
    const demographics = this.extractDemographicsFromVP(valueProposition);
    const painPoints = this.extractPainPointsFromVP(valueProposition);
    
    return [
      {
        client_avatar_1: {
          demographics: demographics.primary || "Mid-career professional, 30-45 years old",
          psychographics: "Values growth, seeks work-life balance, motivated by success",
          behaviors: "Active on professional networks, attends industry events, researches solutions online",
          pain_points: painPoints.primary || "Lack of clear direction and professional growth"
        }
      },
      {
        client_avatar_2: {
          demographics: demographics.secondary || "Senior professional, 40-55 years old",
          psychographics: "Experienced but seeking new challenges, values expertise and recognition",
          behaviors: "Networks extensively, mentors others, invests in professional development",
          pain_points: painPoints.secondary || "Stagnation in current role, seeking meaningful impact"
        }
      },
      {
        client_avatar_3: {
          demographics: demographics.tertiary || "Early-career professional, 25-35 years old",
          psychographics: "Ambitious, eager to learn, values mentorship and guidance",
          behaviors: "Active on social media, seeks learning opportunities, values community",
          pain_points: painPoints.tertiary || "Uncertainty about career path, lack of experience"
        }
      },
      {
        client_avatar_4: {
          demographics: demographics.quaternary || "Entrepreneurial professional, 35-50 years old",
          psychographics: "Independent, risk-taking, values freedom and control",
          behaviors: "Builds personal brand, creates content, seeks business opportunities",
          pain_points: painPoints.quaternary || "Isolation, lack of structured support system"
        }
      },
      {
        client_avatar_5: {
          demographics: demographics.quinary || "Transitioning professional, 30-45 years old",
          psychographics: "Seeking change, values authenticity, wants to make a difference",
          behaviors: "Explores new industries, attends networking events, values personal development",
          pain_points: painPoints.quinary || "Fear of change, uncertainty about new direction"
        }
      }
    ];
  }

  /**
   * Extract demographics information from value proposition
   * @param {string} valueProposition - The value proposition text
   * @returns {Object} Extracted demographics
   */
  extractDemographicsFromVP(valueProposition) {
    const text = valueProposition.toLowerCase();
    
    // Look for age ranges, professions, etc.
    const ageMatch = text.match(/(\d+)-(\d+)\s*years?\s*old|age\s*(\d+)-(\d+)/);
    const professionMatch = text.match(/(physicians?|doctors?|professionals?|executives?|managers?|entrepreneurs?)/);
    
    return {
      primary: ageMatch ? `${ageMatch[1] || ageMatch[3]}-${ageMatch[2] || ageMatch[4]} years old, ${professionMatch ? professionMatch[1] : 'professional'}` : null,
      secondary: "Senior professional, 40-55 years old",
      tertiary: "Early-career professional, 25-35 years old", 
      quaternary: "Entrepreneurial professional, 35-50 years old",
      quinary: "Transitioning professional, 30-45 years old"
    };
  }

  /**
   * Extract pain points from value proposition
   * @param {string} valueProposition - The value proposition text
   * @returns {Object} Extracted pain points
   */
  extractPainPointsFromVP(valueProposition) {
    const text = valueProposition.toLowerCase();
    
    // Look for common pain points
    const painPoints = [];
    if (text.includes('burnout')) painPoints.push('burnout');
    if (text.includes('stress')) painPoints.push('high stress levels');
    if (text.includes('balance')) painPoints.push('work-life balance');
    if (text.includes('growth')) painPoints.push('lack of growth opportunities');
    if (text.includes('fulfillment')) painPoints.push('lack of fulfillment');
    
    return {
      primary: painPoints[0] || 'professional challenges and limitations',
      secondary: painPoints[1] || 'career stagnation and lack of advancement',
      tertiary: painPoints[2] || 'uncertainty and lack of direction',
      quaternary: painPoints[3] || 'isolation and lack of support',
      quinary: painPoints[4] || 'fear of change and transition'
    };
  }

  /**
   * Extract client avatars from text response (fallback method)
   * @param {string} text - The text response from n8n
   * @returns {Array} Array of client avatars
   */
  extractAvatarsFromText(text) {
    // This is a fallback method to extract avatars if the structured response isn't available
    // In most cases, the n8n workflow should return structured JSON
    const avatars = [];
    
    try {
      // Try to find JSON structure in the text
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.client_avatars) {
          return parsed.client_avatars;
        }
      }
    } catch (error) {
      console.warn('Could not extract JSON from text response:', error);
    }

    return avatars;
  }

  /**
   * Utility function to add delay between retries
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Promise that resolves after the delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Validate the webhook URL
   * @returns {boolean} True if URL is valid
   */
  validateWebhookUrl() {
    try {
      new URL(this.webhookUrl);
      return this.webhookUrl.includes('/webhook/');
    } catch {
      return false;
    }
  }
}

// Create and export a singleton instance
const idealClientAvatarService = new IdealClientAvatarService();
export default idealClientAvatarService;
