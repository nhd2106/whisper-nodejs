#!/usr/bin/env python3
import sys
import json
import os
import warnings

# Suppress warnings
warnings.filterwarnings("ignore")

def transcribe_audio(audio_path, language="en", model_size="base"):
    """
    Transcribe audio file using OpenAI Whisper
    
    Args:
        audio_path: Path to the audio file
        language: Language code (e.g., 'en', 'vi', 'fr')
        model_size: Whisper model size (tiny, base, small, medium, large)
    """
    try:
        import whisper
        import torch
    except ImportError as e:
        print(json.dumps({
            "error": f"Failed to import required modules: {str(e)}",
            "text": "",
            "segments": []
        }))
        sys.exit(1)

    try:
        if not os.path.exists(audio_path):
            raise FileNotFoundError(f"Audio file not found: {audio_path}")

        # Check if CPU-only mode is forced
        cpu_only = os.environ.get("WHISPER_CPU_ONLY", "0") == "1"
        
        # Determine device
        if cpu_only:
            device = "cpu"
        else:
            device = "cuda" if torch.cuda.is_available() else "cpu"
            
        # Load the Whisper model
        model = whisper.load_model(model_size, device=device)
        
        # Transcribe with word timestamps
        result = model.transcribe(
            audio_path,
            language=language,
            word_timestamps=True,
            verbose=False,
            fp16=False
        )
        
        # Format segments
        segments = []
        for segment in result.get("segments", []):
            words = []
            if "words" in segment:
                for word in segment["words"]:
                    words.append({
                        "text": word.get("text", "").strip(),
                        "start": word.get("start", 0),
                        "end": word.get("end", 0)
                    })
            
            segments.append({
                "text": segment.get("text", "").strip(),
                "start": segment.get("start", 0),
                "end": segment.get("end", 0),
                "words": words
            })
        
        output = {
            "text": result.get("text", "").strip(),
            "segments": segments,
            "language": result.get("language", language),
            "duration": max([s["end"] for s in segments]) if segments else 0
        }
        
        print(json.dumps(output, ensure_ascii=False))
        
    except Exception as e:
        print(json.dumps({
            "error": str(e),
            "text": "",
            "segments": []
        }))
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({
            "error": "Usage: python whisper_transcribe.py <audio_file> [language] [model_size]",
            "text": "",
            "segments": []
        }))
        sys.exit(1)
    
    audio_path = sys.argv[1]
    language = sys.argv[2] if len(sys.argv) > 2 else "en"
    model_size = sys.argv[3] if len(sys.argv) > 3 else "base"
    
    transcribe_audio(audio_path, language, model_size)