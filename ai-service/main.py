
# =========================================
# IMPORT REQUIRED LIBRARIES
# =========================================

import os
import tempfile

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from transcription import model

# =========================================
# CREATE FASTAPI APPLICATION
# =========================================

app = FastAPI(
    title="VoxAI AI Service",
    description="Multilingual Speech-to-Text API",
    version="1.0.0"
)

# =========================================
# ENABLE LOCAL AND PRODUCTION FRONTEND
# =========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://voxai-frontend.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# =========================================
# ROOT API
# =========================================

@app.get("/")
def home():
    return {
        "message": "VoxAI AI Service is running!"
    }

# =========================================
# HEALTH CHECK API
# =========================================

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "VoxAI AI Service"
    }

# =========================================
# SPEECH TO TEXT API
# =========================================

@app.post("/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str = Form("auto")
):

    temp_file_path = None

    try:

        # =========================================
        # 1. VALIDATE SELECTED LANGUAGE
        # =========================================

        allowed_languages = ["auto", "en", "hi", "mixed"]

        if language not in allowed_languages:
            raise HTTPException(
                status_code=400,
                detail="Supported languages are English, Hindi, and Hindi + English."
            )

        # =========================================
        # 2. VALIDATE AUDIO FILE
        # =========================================

        if not file.content_type or not file.content_type.startswith("audio/"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a valid audio file."
            )

        # =========================================
        # 3. SAVE AUDIO TEMPORARILY
        # =========================================

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=os.path.splitext(file.filename or "")[1] or ".webm"
        ) as temp_file:

            temp_file.write(await file.read())
            temp_file_path = temp_file.name

        # =========================================
        # 4. MAP SELECTED LANGUAGE
        # =========================================

        language_map = {
            "auto": None,
            "en": "en",
            "hi": "hi",
            "mixed": None
        }

        whisper_language = language_map[language]

        # =========================================
        # 5. PREPARE TRANSCRIPTION PROMPT
        # =========================================

        transcription_prompt = None

        if language == "hi":
            transcription_prompt = (
                "The speech is in Hindi. "
                "Write Hindi words using Devanagari script. "
                "Keep English technical words in English."
            )

        elif language == "mixed":
            transcription_prompt = (
                "The speech contains Hindi and English. "
                "Write Hindi words in Devanagari script "
                "and English words in English script. "
                "Do not translate the spoken words."
            )

        # =========================================
        # 6. TRANSCRIBE AUDIO
        # =========================================

       

        # =========================================
        # 5. TRANSCRIBE AUDIO (NO PROMPT)
        # =========================================

        segments, info = model.transcribe(
            temp_file_path,
            language=whisper_language,
            beam_size=5,
            vad_filter=True,
            condition_on_previous_text=False,
            temperature=0.0
        )



        # =========================================
        # 7. COLLECT TRANSCRIPTION SEGMENTS
        # =========================================

        transcript_segments = []

        for segment in segments:
            transcript_segments.append({
                "start": round(segment.start, 2),
                "end": round(segment.end, 2),
                "text": segment.text.strip()
            })

        # =========================================
        # 8. COMBINE TRANSCRIPTION TEXT
        # =========================================

        full_text = " ".join(
            segment["text"]
            for segment in transcript_segments
        )

        # =========================================
        # 9. RETURN TRANSCRIPTION RESULT
        # =========================================

        return {
            "success": True,
            "language": info.language,
            "language_probability": round(info.language_probability, 3),
            "selected_language": language,
            "transcript": full_text,
            "segments": transcript_segments
        }

    # =========================================
    # 10. HANDLE ERRORS
    # =========================================

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Transcription failed: {str(error)}"
        )

    # =========================================
    # 11. DELETE TEMPORARY AUDIO FILE
    # =========================================

    finally:
        if temp_file_path and os.path.exists(temp_file_path):
            os.remove(temp_file_path)