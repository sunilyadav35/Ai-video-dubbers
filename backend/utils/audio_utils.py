import subprocess
import uuid

def extract_audio(video_path):
    audio_path = f"uploads/{uuid.uuid4()}.wav"

    cmd = f'ffmpeg -y -i "{video_path}" -q:a 0 -map a "{audio_path}"'
    result = subprocess.run(cmd, shell=True)

    if result.returncode != 0:
        raise Exception("FFmpeg audio extract failed")

    return audio_path