import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

export interface WhisperWord {
  text: string;
  start: number;
  end: number;
}

export interface WhisperSegment {
  text: string;
  start: number;
  end: number;
  words?: WhisperWord[];
}

export interface WhisperResult {
  text: string;
  segments: WhisperSegment[];
  language?: string;
  duration?: number;
}

export interface WhisperOptions {
  language?: string;
  modelSize?: 'tiny' | 'base' | 'small' | 'medium' | 'large';
  pythonPath?: string;
  cpuOnly?: boolean;
  verbose?: boolean;
}

export class WhisperTranscriber {
  private pythonScriptPath: string;
  private pythonPath: string;
  private isInitialized: boolean = false;

  constructor(options?: { pythonPath?: string }) {
    // Use virtual environment Python if available, otherwise system Python
    this.pythonPath = options?.pythonPath || this.findPython();
    this.pythonScriptPath = path.join(__dirname, '..', 'python', 'whisper_transcribe.py');
  }

  private findPython(): string {
    // Check for virtual environment first
    const packageRoot = path.join(__dirname, '..');
    const venvPaths = process.platform === 'win32'
      ? [
          path.join(packageRoot, '.venv', 'Scripts', 'python.exe'),
          path.join(process.cwd(), '.venv', 'Scripts', 'python.exe'),
        ]
      : [
          path.join(packageRoot, '.venv', 'bin', 'python'),
          path.join(packageRoot, '.venv', 'bin', 'python3'),
          path.join(process.cwd(), '.venv', 'bin', 'python'),
          path.join(process.cwd(), '.venv', 'bin', 'python3'),
        ];

    for (const venvPath of venvPaths) {
      if (fs.existsSync(venvPath)) {
        return venvPath;
      }
    }

    // Fall back to system Python
    return process.platform === 'win32' ? 'python' : 'python3';
  }

  /**
   * Check if Whisper and dependencies are installed
   */
  async checkDependencies(): Promise<boolean> {
    return new Promise((resolve) => {
      const checkScript = `
import sys
try:
    import whisper
    import torch
    print("OK")
    sys.exit(0)
except ImportError as e:
    print(f"Missing: {e}")
    sys.exit(1)
`;

      const pythonProcess = spawn(this.pythonPath, ['-c', checkScript]);
      
      pythonProcess.on('close', (code) => {
        resolve(code === 0);
      });
    });
  }

  /**
   * Install Whisper and required dependencies
   */
  async installDependencies(): Promise<void> {
    return new Promise((resolve, reject) => {
      console.log('Installing Whisper dependencies...');
      
      const packages = ['openai-whisper', 'torch'];
      const pipProcess = spawn(this.pythonPath, [
        '-m', 'pip', 'install', '--upgrade', ...packages
      ]);

      pipProcess.stdout.on('data', (data) => {
        if (process.env.WHISPER_VERBOSE === 'true') {
          console.log(data.toString());
        }
      });

      pipProcess.stderr.on('data', (data) => {
        console.error(data.toString());
      });

      pipProcess.on('close', (code) => {
        if (code === 0) {
          console.log('Whisper dependencies installed successfully');
          resolve();
        } else {
          reject(new Error(`Failed to install dependencies (exit code: ${code})`));
        }
      });
    });
  }

  /**
   * Initialize the transcriber (check/install dependencies)
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    const depsInstalled = await this.checkDependencies();
    if (!depsInstalled) {
      console.log('Whisper dependencies not found. Installing...');
      await this.installDependencies();
    }

    this.isInitialized = true;
  }

  /**
   * Transcribe an audio file
   */
  async transcribe(
    audioPath: string,
    options?: WhisperOptions
  ): Promise<WhisperResult> {
    // Ensure dependencies are installed
    if (!this.isInitialized) {
      await this.initialize();
    }

    return new Promise((resolve, reject) => {
      if (!fs.existsSync(audioPath)) {
        reject(new Error(`Audio file not found: ${audioPath}`));
        return;
      }

      const args = [
        this.pythonScriptPath,
        audioPath,
        options?.language || 'en',
        options?.modelSize || 'base'
      ];

      const env = {
        ...process.env,
        WHISPER_CPU_ONLY: options?.cpuOnly ? '1' : '0'
      };

      const pythonProcess = spawn(this.pythonPath, args, { env });

      let outputData = '';
      let errorData = '';

      pythonProcess.stdout.on('data', (data) => {
        outputData += data.toString();
      });

      pythonProcess.stderr.on('data', (data) => {
        errorData += data.toString();
        if (options?.verbose) {
          console.warn('Whisper stderr:', data.toString());
        }
      });

      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`Whisper process exited with code ${code}: ${errorData}`));
          return;
        }

        try {
          const result = JSON.parse(outputData);
          
          if (result.error) {
            reject(new Error(result.error));
            return;
          }

          resolve(result as WhisperResult);
        } catch (e) {
          const error = e as Error;
          reject(new Error(`Failed to parse Whisper output: ${error.message}`));
        }
      });
    });
  }

  /**
   * Transcribe with automatic retry on failure
   */
  async transcribeWithRetry(
    audioPath: string,
    options?: WhisperOptions,
    maxRetries: number = 3
  ): Promise<WhisperResult> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        if (options?.verbose) {
          console.log(`Transcription attempt ${attempt}/${maxRetries}`);
        }
        
        return await this.transcribe(audioPath, options);
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < maxRetries) {
          const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 10000);
          if (options?.verbose) {
            console.log(`Retrying in ${waitTime}ms...`);
          }
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    throw new Error(`Transcription failed after ${maxRetries} attempts: ${lastError?.message}`);
  }
}

// Export a default instance
export const whisper = new WhisperTranscriber();

// Also export for convenience
export default WhisperTranscriber;