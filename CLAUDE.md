# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Build and Development
```bash
npm run build        # Compile TypeScript to JavaScript (outputs to dist/)
npm run clean        # Remove dist directory
npm test            # Run Jest tests (framework configured but no tests implemented yet)
```

### Installation and Setup
```bash
npm install         # Install Node.js dependencies and Python requirements automatically
npm run postinstall # Manually trigger Python dependency setup (runs scripts/setup.js)
```

### Publishing
```bash
npm run prepublishOnly  # Build and test before publishing
npm publish            # Publish to NPM registry
```

## Architecture

This is a Node.js/TypeScript wrapper around OpenAI's Whisper speech recognition model. The architecture consists of:

1. **Node.js Layer** (`src/index.ts`): 
   - `WhisperTranscriber` class provides the main API
   - Spawns Python subprocess for actual transcription
   - Handles JSON communication with Python script
   - Implements retry logic with exponential backoff

2. **Python Bridge** (`python/whisper_transcribe.py`):
   - Executes OpenAI Whisper model
   - Returns structured JSON with word-level timestamps
   - Handles model loading and audio processing

3. **Key Design Patterns**:
   - **Subprocess Communication**: Node.js spawns Python child process, communicates via JSON over stdout/stderr
   - **Automatic Setup**: Post-install script automatically installs Python dependencies
   - **Environment Detection**: Automatically finds Python executable, supports virtual environments
   - **Error Recovery**: Built-in retry mechanism for transient failures

## Development Notes

### TypeScript Configuration
- Strict mode enabled
- Target: ES2020, Module: CommonJS
- Source maps and declarations generated
- Output directory: `dist/`

### Python Requirements
- Python 3.7+ required
- Virtual environment automatically created at `.venv/`
- Dependencies: openai-whisper, torch, numpy, numba
- GPU support optional (falls back to CPU)
- Installation handles macOS Python restrictions by using venv

### Integration with VideoGenerator
The `integration-example.ts` file shows how to integrate with an existing VideoGenerator workflow. Key points:
- Replace hardcoded transcript with dynamic Whisper transcription
- Supports word-level timestamps for subtitle synchronization
- Model size configurable based on accuracy/speed tradeoff

### Testing
Jest is configured but no tests are implemented. When adding tests:
- Place test files as `*.test.ts` 
- They are excluded from TypeScript compilation
- Run with `npm test`