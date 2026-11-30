
# =========================================
# LOAD VOXAI SPEECH RECOGNITION MODEL
# =========================================

from faster_whisper import WhisperModel

print("Loading VoxAI speech recognition model...")

model = WhisperModel(
    "medium",
    device="cpu",
    compute_type="int8",
    cpu_threads=4,
    num_workers=1
)

print("VoxAI speech recognition model loaded successfully!")
