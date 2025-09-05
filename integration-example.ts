// Example integration with your existing VideoGenerator

import { WhisperTranscriber } from './dist';
import * as path from 'path';

// Create a Whisper service that can be used in your VideoGenerator
export class WhisperService {
  private transcriber: WhisperTranscriber;

  constructor() {
    // Use the existing virtual environment
    const venvPath = path.join(
      process.cwd(),
      'src',
      'services',
      'venv',
      'bin',
      'python3'
    );
    
    this.transcriber = new WhisperTranscriber({
      pythonPath: venvPath
    });
  }

  /**
   * Transcribe audio and get word-level timestamps
   * This replaces the current generateAudioTranscript method
   */
  async transcribeAudio(
    audioPath: string,
    language: string = 'en'
  ): Promise<any> {
    try {
      const result = await this.transcriber.transcribeWithRetry(audioPath, {
        language,
        modelSize: 'small', // You can make this configurable
        verbose: true
      }, 3);

      // Format to match your existing structure
      return {
        text: result.text,
        segments: result.segments.map(segment => ({
          text: segment.text.trim(),
          start: segment.start,
          end: segment.end,
          words: segment.words || []
        }))
      };
    } catch (error) {
      console.error('Transcription error:', error);
      return {
        text: '',
        segments: []
      };
    }
  }
}

// Usage in VideoGenerator.ts:
// Replace the current Python subprocess call with:
/*
import { WhisperService } from '../whisper-nodejs/integration-example';

class VideoGenerator {
  private whisperService: WhisperService;
  
  constructor() {
    // ... existing code ...
    this.whisperService = new WhisperService();
  }
  
  async generateAudioTranscript(
    audioPath: string,
    language: string = "en"
  ): Promise<any> {
    return this.whisperService.transcribeAudio(audioPath, language);
  }
}
*/