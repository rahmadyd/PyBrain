import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Read environment variables from .env.local if exists
const envPath = join(__dirname, '..', '.env.local')
let nvidiaApiKey = process.env.NVIDIA_API_KEY

try {
  const envContent = readFileSync(envPath, 'utf8')
  const envLines = envContent.split('\n')
  for (const line of envLines) {
    if (line.startsWith('NVIDIA_API_KEY=')) {
      nvidiaApiKey = line.substring('NVIDIA_API_KEY='.length).trim()
      break
    }
  }
} catch {
  // .env.local doesn't exist, use process.env
}

if (!nvidiaApiKey) {
  console.error('❌ NVIDIA_API_KEY not found. Set it in .env.local or environment variable.')
  console.error('   Add to .env.local: NVIDIA_API_KEY=your_key_here')
  process.exit(1)
}

console.log('✅ NVIDIA_API_KEY found (starts with:', nvidiaApiKey.substring(0, 8) + '...)')

// First, test the /api/health endpoint
async function testHealth() {
  console.log('\n🧪 Testing /api/health endpoint...')
  
  // In a real test, we would start the server and make HTTP request
  // For now, we'll directly import and test the health function
  try {
    const { default: healthHandler } = await import('../api/health.js')
    const response = await healthHandler(new Request('http://localhost/api/health'))
    const data = await response.json()
    
    console.log('📊 Health check response:', {
      status: data.status,
      nvidiaAvailable: data.nvidia?.available,
      modelCount: data.nvidia?.modelCount,
    })
    
    if (data.status === 'healthy' && data.nvidia?.available) {
      console.log('✅ Health check PASSED')
      return data.nvidia?.modelCount || 0
    } else {
      console.error('❌ Health check FAILED:', data)
      return 0
    }
  } catch (error) {
    console.error('❌ Health check error:', error.message)
    return 0
  }
}

// Test that we can get models list
async function testModels() {
  console.log('\n🧪 Testing models endpoint...')
  try {
    const { listNvidiaModels } = await import('../api/_lib/nvidia.js')
    const models = await listNvidiaModels()
    
    console.log(`📊 Found ${models.length} models`)
    console.log('📋 First 5 models:', models.slice(0, 5))
    
    if (models.length > 0) {
      console.log('✅ Models check PASSED')
      return models[0] // Return first model for generate test
    } else {
      console.error('❌ No models found')
      return null
    }
  } catch (error) {
    console.error('❌ Models check error:', error.message)
    return null
  }
}

// Test generate endpoint (simplified - just test the function logic)
async function testGenerateLogic(model) {
  console.log(`\n🧪 Testing generate logic with model: ${model}...`)
  
  try {
    // Import the generate handler
    const { default: generateHandler } = await import('../api/generate.js')
    
    // Create a mock request
    const request = new Request('http://localhost/api/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ model, mode: 'brain-quiz' })
    })
    
    console.log('📤 Sending generate request...')
    
    // Note: This will actually call the NVIDIA API and generate questions
    // We'll catch errors but let it run to see if it works
    try {
      const response = await generateHandler(request)
      const data = await response.json()
      
      if (response.status === 200) {
        console.log('✅ Generate test PASSED')
        console.log(`📦 Generated package: ${data.package?.id}`)
        console.log(`📝 Questions: ${data.package?.questions?.length || 0}`)
        return true
      } else {
        console.error(`❌ Generate failed with status ${response.status}:`, data.error)
        return false
      }
    } catch (error) {
      console.error('❌ Generate error:', error.message)
      
      // Log more details if available
      if (error.cause) {
        console.error('🔍 Error cause:', error.cause)
      }
      
      return false
    }
  } catch (error) {
    console.error('❌ Failed to load generate handler:', error.message)
    return false
  }
}

async function runTests() {
  console.log('🚀 Starting smoke tests for generate soal...')
  console.log('=============================================')
  
  // First, set the API key in process.env for the imported modules
  process.env.NVIDIA_API_KEY = nvidiaApiKey
  
  const modelCount = await testHealth()
  
  if (modelCount === 0) {
    console.error('\n❌ Health check failed, aborting further tests')
    process.exit(1)
  }
  
  const testModel = await testModels()
  
  if (!testModel) {
    console.error('\n❌ Models check failed, aborting generate test')
    process.exit(1)
  }
  
  console.log(`\n🎯 Selected model for generate test: ${testModel}`)
  console.log('⚠️  Note: This will make a real API call to NVIDIA and may consume credits')
  
  // Ask for confirmation before making real API call
  console.log('\nPress Ctrl+C to cancel, or wait 5 seconds to continue...')
  await new Promise(resolve => setTimeout(resolve, 5000))
  
  const generateSuccess = await testGenerateLogic(testModel)
  
  console.log('\n=============================================')
  console.log('📊 TEST SUMMARY:')
  console.log(`✅ NVIDIA_API_KEY: ${nvidiaApiKey ? 'Set' : 'Missing'}`)
  console.log(`✅ Health endpoint: ${modelCount > 0 ? 'PASS' : 'FAIL'}`)
  console.log(`✅ Models endpoint: ${testModel ? 'PASS' : 'FAIL'}`)
  console.log(`✅ Generate soal: ${generateSuccess ? 'PASS' : 'FAIL'}`)
  
  if (generateSuccess) {
    console.log('\n🎉 All tests PASSED! Generate soal should be working.')
    process.exit(0)
  } else {
    console.log('\n❌ Some tests FAILED. Check the error messages above.')
    process.exit(1)
  }
}

runTests().catch(error => {
  console.error('❌ Unhandled error in smoke tests:', error)
  process.exit(1)
})