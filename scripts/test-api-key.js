import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

console.log('🔑 Testing NVIDIA API key validity...')

// Read API key from .env.local
const envPath = join(__dirname, '..', '.env.local')
let apiKey = null

try {
  const envContent = readFileSync(envPath, 'utf8')
  const envLines = envContent.split('\n')
  for (const line of envLines) {
    if (line.startsWith('NVIDIA_API_KEY=')) {
      apiKey = line.substring('NVIDIA_API_KEY='.length).trim()
      break
    }
  }
} catch {
  console.error('❌ .env.local not found')
  process.exit(1)
}

if (!apiKey) {
  console.error('❌ NVIDIA_API_KEY not found in .env.local')
  process.exit(1)
}

console.log('✅ Found API key in .env.local')

// Test the API key directly with NVIDIA API
async function testNvidiaApiKey() {
  console.log('\n🔌 Testing NVIDIA API key...')
  
  try {
    const response = await fetch('https://integrate.api.nvidia.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      }
    })
    
    console.log(`📊 Response status: ${response.status} ${response.statusText}`)
    
    if (response.ok) {
      const data = await response.json()
      const models = data.data || []
      console.log(`✅ API key VALID - Found ${models.length} models`)
      
      // Filter for chat models
      const chatModels = models
        .filter(model => model.id && typeof model.id === 'string')
        .filter(model => !/embed|rerank|bge-|clip|sdxl|stable-diffusion|cosmos|trellis|whisper|parakeet|riva|ocr|tts|asr|deplot|fuyu|neva|vila|paligemma|molmim|diffdock|esmfold|alphafold/i.test(model.id))
      
      console.log(`💬 Chat models available: ${chatModels.length}`)
      
      if (chatModels.length > 0) {
        console.log('📋 First 5 chat models:')
        chatModels.slice(0, 5).forEach((model, i) => {
          console.log(`   ${i + 1}. ${model.id}`)
        })
      }
      
      return chatModels.length
    } else {
      const errorText = await response.text()
      console.error('❌ API key INVALID or error:', errorText)
      
      if (response.status === 401) {
        console.error('🔒 Error: Unauthorized (401) - API key may be incorrect or expired')
      } else if (response.status === 403) {
        console.error('🔒 Error: Forbidden (403) - API key may not have required permissions')
      } else if (response.status === 429) {
        console.error('⚠️  Error: Rate limited (429) - Too many requests, try again later')
      }
      
      return 0
    }
  } catch (error) {
    console.error('❌ Network error testing API key:', error.message)
    return 0
  }
}

// Test generate endpoint by checking if the file exists and has proper structure
function testGenerateEndpointFile() {
  console.log('\n📄 Checking generate endpoint file structure...')
  
  try {
    const generatePath = join(__dirname, '..', 'api', 'generate.ts')
    const generateContent = readFileSync(generatePath, 'utf8')
    
    console.log('✅ generate.ts file exists')
    
    // Check for important components
    const checks = {
      hasConfig: generateContent.includes('export const config = { runtime: \'edge\' }'),
      hasHandler: generateContent.includes('export default async function handler'),
      hasNvidiaImport: generateContent.includes('chatCompletion'),
      hasErrorHandling: generateContent.includes('console.error') && generateContent.includes('ApiError'),
    }
    
    let passed = 0
    let total = 0
    
    for (const [checkName, checkResult] of Object.entries(checks)) {
      total++
      if (checkResult) {
        passed++
        console.log(`✅ ${checkName}`)
      } else {
        console.log(`❌ ${checkName}`)
      }
    }
    
    console.log(`📊 File structure: ${passed}/${total} checks passed`)
    
    return passed === total
  } catch (error) {
    console.error('❌ Error reading generate.ts:', error.message)
    return false
  }
}

// Test nvidia.ts file for timeout protection
function testTimeoutImplementation() {
  console.log('\n⏱️  Checking timeout implementation...')
  
  try {
    const nvidiaPath = join(__dirname, '..', 'api', '_lib', 'nvidia.ts')
    const nvidiaContent = readFileSync(nvidiaPath, 'utf8')
    
    console.log('✅ nvidia.ts file exists')
    
    // Check for timeout implementation
    const checks = {
      hasAbortController: nvidiaContent.includes('AbortController'),
      hasTimeout: nvidiaContent.includes('15000'),
      hasTimeoutMessage: nvidiaContent.includes('15 detik'),
      hasClearTimeout: nvidiaContent.includes('clearTimeout'),
    }
    
    let passed = 0
    let total = 0
    
    for (const [checkName, checkResult] of Object.entries(checks)) {
      total++
      if (checkResult) {
        passed++
        console.log(`✅ ${checkName}`)
      } else {
        console.log(`❌ ${checkName}`)
      }
    }
    
    console.log(`📊 Timeout implementation: ${passed}/${total} checks passed`)
    
    return passed >= 3 // At least 3 out of 4 checks should pass
  } catch (error) {
    console.error('❌ Error reading nvidia.ts:', error.message)
    return false
  }
}

async function runTests() {
  console.log('🚀 Starting comprehensive API verification...')
  console.log('=============================================')
  
  const modelCount = await testNvidiaApiKey()
  const generateFileOk = testGenerateEndpointFile()
  const timeoutOk = testTimeoutImplementation()
  
  console.log('\n=============================================')
  console.log('📊 VERIFICATION SUMMARY:')
  console.log(`✅ API Key Test: ${modelCount > 0 ? 'VALID (' + modelCount + ' chat models)' : 'INVALID'}`)
  console.log(`✅ Generate Endpoint: ${generateFileOk ? 'PASS' : 'FAIL'}`)
  console.log(`✅ Timeout Protection: ${timeoutOk ? 'PASS' : 'FAIL'}`)
  
  if (modelCount > 0 && generateFileOk && timeoutOk) {
    console.log('\n🎉 ALL CHECKS PASSED!')
    console.log('   The NVIDIA API key is valid and configuration is correct.')
    console.log('   Generate soal should work with proper timeout protection.')
    console.log('\n⚠️  Note: Full end-to-end test would make actual API calls')
    console.log('   and consume credits. Current verification shows all')
    console.log('   prerequisites are met for successful generate operations.')
    
    return true
  } else {
    console.log('\n❌ SOME CHECKS FAILED')
    
    if (modelCount === 0) {
      console.log('   🔍 Issue: API key may be invalid or expired')
      console.log('   💡 Solution: Check the API key in .env.local')
    }
    
    if (!generateFileOk) {
      console.log('   🔍 Issue: Generate endpoint file structure incomplete')
      console.log('   💡 Solution: Check generate.ts for missing components')
    }
    
    if (!timeoutOk) {
      console.log('   🔍 Issue: Timeout protection may be incomplete')
      console.log('   💡 Solution: Verify AbortController implementation')
    }
    
    return false
  }
}

runTests().then(success => {
  if (success) {
    console.log('\n✅ Verification completed successfully')
    process.exit(0)
  } else {
    console.log('\n❌ Verification failed - see issues above')
    process.exit(1)
  }
}).catch(error => {
  console.error('❌ Unhandled error in verification:', error)
  process.exit(1)
})