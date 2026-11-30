
# =========================================
# PYTHON BASE IMAGE
# =========================================
FROM python:3.11-slim

WORKDIR /app

# =========================================
# INSTALL FFMPEG
# =========================================
RUN apt-get update && apt-get install -y ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# =========================================
# INSTALL PYTHON DEPENDENCIES
# =========================================
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# =========================================
# COPY AI SERVICE FILES
# =========================================
COPY main.py transcription.py ./

# =========================================
# START FASTAPI SERVER
# =========================================
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
