from gtts import gTTS
import uuid

def generate_speech(text, language="hi"):
    output_path = f"outputs/{uuid.uuid4()}.mp3"

    tts = gTTS(text=text, lang=language)
    tts.save(output_path)

    return output_path