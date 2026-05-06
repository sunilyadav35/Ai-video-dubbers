from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os, uuid, shutil, traceback

from services.whisper_service import transcribe_audio
from services.translate_service import translate_text
from services.tts_service import generate_speech
from services.merge_service import merge_audio_video
from utils.audio_utils import extract_audio

app = FastAPI()

# ✅ CORS
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# folders
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

# serve outputs
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")

# in-memory status store
task_status = {}

# 🔥 BACKGROUND PROCESS
def process_video(task_id, video_path, language):
    try:
        print("🎧 STEP 1: Extract audio")
        task_status[task_id] = "transcribing"
        audio_path = extract_audio(video_path)

        print("🧠 STEP 2: Transcribe")
        text = transcribe_audio(audio_path)

        print("🌍 STEP 3: Translate")
        translated = translate_text(text, target_lang=language)
        print("TRANSLATED:", translated)

        print("🔊 STEP 4: TTS")
        speech_path = generate_speech(translated, language)

        print("🎬 STEP 5: Merge")
        task_status[task_id] = "merging"
        output_video = merge_audio_video(video_path, speech_path)

        print("✅ DONE")

        task_status[task_id] = "done"
        task_status[task_id + "_output"] = f"http://localhost:8000/outputs/{os.path.basename(output_video)}"

    except Exception as e:
        print("❌ BACKGROUND ERROR:", str(e))
        traceback.print_exc()
        task_status[task_id] = "error"
        task_status[task_id + "_error"] = str(e)


# 🚀 START DUB
@app.post("/dub")
async def dub_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    language: str = Form("hi"),
):
    try:
        print("🚀 Upload received")

        task_id = str(uuid.uuid4())

        video_path = os.path.join(UPLOAD_DIR, f"{task_id}_{file.filename}")

        with open(video_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        task_status[task_id] = "uploading"

        background_tasks.add_task(process_video, task_id, video_path, language)

        return {"task_id": task_id}

    except Exception as e:
        print("❌ ERROR IN /dub:", str(e))
        traceback.print_exc()
        return {"error": str(e)}


# 📊 STATUS API
@app.get("/status/{task_id}")
def get_status(task_id: str):
    return {
        "status": task_status.get(task_id, "unknown"),
        "output": task_status.get(task_id + "_output"),
        "error": task_status.get(task_id + "_error"),
    }


@app.get("/")
def home():
    return {"message": "AI Video Dubber API running 🚀"}