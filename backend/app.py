from flask import Flask, request, jsonify, send_from_directory
from texture_gen import run_style_transfer
from PIL import Image
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = './uploads'
OUTPUT_FOLDER = './public/textures'
OUTPUT_PATH = os.path.join(OUTPUT_FOLDER, 'stylized.jpg')

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# Global progress variable
progress = 0

@app.route('/progress')
def get_progress():
    return jsonify({'progress': progress})

@app.route('/upload-texture', methods=['POST'])
def upload_and_generate_texture():
    global progress
    progress = 0  # Reset progress

    content = request.files.get('content')
    style = request.files.get('style')

    if not content or not style:
        return jsonify({'error': 'Both content and style images are required'}), 400

    content_path = os.path.join(UPLOAD_FOLDER, 'content.jpg')
    style_path = os.path.join(UPLOAD_FOLDER, 'style.jpg')

    content.save(content_path)
    style.save(style_path)

    try:
        result = run_style_transfer(content_path, style_path, OUTPUT_PATH)
        progress = 100  # Ensure completion
        return jsonify({'success': True, 'url': '/textures/stylized.jpg'})
    except Exception as e:
        progress = 0
        return jsonify({'error': str(e)}), 500

@app.route('/textures/<path:filename>')
def serve_texture(filename):
    return send_from_directory(OUTPUT_FOLDER, filename)

if __name__ == '__main__':
    app.run(port=5000, threaded=True)