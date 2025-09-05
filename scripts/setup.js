#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🎤 Setting up Whisper for Node.js...\n');

// Detect Python
function findPython() {
  const pythonCommands = process.platform === 'win32' 
    ? ['python', 'python3']
    : ['python3', 'python'];

  for (const cmd of pythonCommands) {
    try {
      const result = require('child_process').execSync(`${cmd} --version`, { 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore']
      });
      if (result.includes('Python')) {
        return cmd;
      }
    } catch (e) {
      // Continue to next command
    }
  }
  
  return null;
}

// Check if running in CI environment
const isCI = process.env.CI === 'true' || process.env.CONTINUOUS_INTEGRATION === 'true';

// Skip setup in CI or if explicitly disabled
if (isCI || process.env.SKIP_WHISPER_SETUP === 'true') {
  console.log('⏩ Skipping Whisper setup (CI environment or SKIP_WHISPER_SETUP=true)');
  process.exit(0);
}

const pythonCmd = findPython();

if (!pythonCmd) {
  console.error('❌ Python not found. Please install Python 3.7+ to use Whisper.');
  console.error('   Visit https://www.python.org/downloads/ for installation instructions.');
  process.exit(1);
}

console.log(`✓ Found Python: ${pythonCmd}`);

// Create requirements file
const requirementsPath = path.join(__dirname, '..', 'requirements.txt');
const requirements = `openai-whisper>=20240000
torch>=2.0.0
numpy<2.3,>=1.24
numba>=0.61.0
`;

fs.writeFileSync(requirementsPath, requirements);

// Setup virtual environment
const venvPath = path.join(__dirname, '..', '.venv');
let finalPythonCmd = pythonCmd;

// Check if virtual environment exists
const venvPython = process.platform === 'win32'
  ? path.join(venvPath, 'Scripts', 'python.exe')
  : path.join(venvPath, 'bin', 'python');

if (!fs.existsSync(venvPath)) {
  console.log('\n📁 Creating virtual environment...');
  const createVenv = require('child_process').spawnSync(pythonCmd, ['-m', 'venv', venvPath], {
    stdio: 'inherit'
  });
  
  if (createVenv.status !== 0) {
    console.error('❌ Failed to create virtual environment');
    process.exit(1);
  }
  console.log('✓ Virtual environment created');
}

if (fs.existsSync(venvPython)) {
  finalPythonCmd = venvPython;
  console.log(`✓ Using virtual environment at .venv/`);
} else {
  console.error('❌ Virtual environment Python not found');
  process.exit(1);
}

// Install Python dependencies
console.log('\n📦 Installing Python dependencies in virtual environment...');
console.log('   This may take a few minutes on first install.\n');

// First upgrade pip
require('child_process').spawnSync(finalPythonCmd, [
  '-m', 'pip', 'install', '--upgrade', 'pip'
], {
  stdio: 'inherit'
});

const pipInstall = spawn(finalPythonCmd, [
  '-m', 'pip', 'install', '--upgrade', '-r', requirementsPath
], {
  stdio: 'inherit'
});

pipInstall.on('close', (code) => {
  if (code !== 0) {
    console.error('\n❌ Failed to install Python dependencies.');
    console.error('   You can manually install them by running:');
    console.error(`   ${pythonCmd} -m pip install openai-whisper torch`);
    process.exit(1);
  }
  
  console.log('\n✅ Whisper setup complete!');
  console.log('   You can now use the Whisper transcriber in your Node.js code.');
  console.log('\n   Example usage:');
  console.log('   const { whisper } = require("@whisper/nodejs");');
  console.log('   const result = await whisper.transcribe("audio.mp3");');
});