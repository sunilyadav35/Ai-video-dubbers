import subprocess
import uuid

def merge_audio_video(video_path, audio_path):
    output_path = f"outputs/{uuid.uuid4()}.mp4"

    cmd = f'ffmpeg -y -i "{video_path}" -i "{audio_path}" -c:v copy -c:a aac -map 0:v:0 -map 1:a:0 -shortest "{output_path}"'

    result = subprocess.run(cmd, shell=True)

    if result.returncode != 0:
        raise Exception("FFmpeg merge failed")

    return output_path