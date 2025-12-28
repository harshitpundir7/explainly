import dotenv from 'dotenv';
import OpenAI from 'openai';

dotenv.config();

const apiKey = process.env.OPENAI_API_KEY;

console.log('🔍 Testing OpenAI API Key...\n');

if (!apiKey) {
  console.error('❌ OPENAI_API_KEY not found in .env file');
  process.exit(1);
}

console.log('✅ API Key found in .env');
console.log(`   Length: ${apiKey.length} characters`);
console.log(`   Starts with: ${apiKey.substring(0, 15)}...\n`);

const openai = new OpenAI({
  apiKey: apiKey
});

console.log('🧪 Testing API key with OpenAI...\n');

try {
  // Test with a simple API call
  const response = await openai.models.list();
  console.log('✅ API Key is VALID!');
  console.log(`   Successfully connected to OpenAI API`);
  console.log(`   Available models: ${response.data.length}`);
  process.exit(0);
} catch (error) {
  console.error('❌ API Key test failed!\n');
  
  if (error.status === 401 || error.message?.includes('401')) {
    console.error('   Error: Invalid API key');
    console.error('   The API key is not valid or has been revoked.');
    console.error('   Please check: https://platform.openai.com/api-keys');
  } else if (error.status === 429 || error.message?.includes('quota')) {
    console.error('   Error: Quota exceeded');
    console.error('   Please add credits: https://platform.openai.com/account/billing');
  } else {
    console.error('   Error:', error.message);
  }
  
  process.exit(1);
}

