const { whisper } = require('../dist');
const path = require('path');

async function main() {
  try {
    console.log('🎤 Whisper Node.js Example\n');
    
    // Path to your audio file
    const audioPath = path.join(__dirname, 'sample.mp3');
    
    // Basic transcription
    console.log('Transcribing audio...\n');
    const result = await whisper.transcribe(audioPath, {
      language: 'en',
      modelSize: 'base',
      verbose: true
    });
    
    // Display results
    console.log('\n📝 Transcription Results:');
    console.log('=' .repeat(50));
    
    console.log('\nFull Text:');
    console.log(result.text);
    
    console.log('\n⏱️ Segments with Timestamps:');
    result.segments.forEach((segment, index) => {
      console.log(`\n[Segment ${index + 1}] ${segment.start.toFixed(2)}s - ${segment.end.toFixed(2)}s`);
      console.log(`  "${segment.text}"`);
      
      // Show word-level timestamps if available
      if (segment.words && segment.words.length > 0) {
        console.log('\n  Word timestamps:');
        segment.words.forEach(word => {
          console.log(`    ${word.start.toFixed(2)}s: "${word.text}"`);
        });
      }
    });
    
    console.log('\n' + '='.repeat(50));
    console.log(`\n📊 Summary:`);
    console.log(`  - Language: ${result.language || 'Unknown'}`);
    console.log(`  - Duration: ${result.duration?.toFixed(2) || 'Unknown'} seconds`);
    console.log(`  - Segments: ${result.segments.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the example
main();