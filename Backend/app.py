from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from googletrans import Translator
import os

app = Flask(__name__, static_folder="../Frontend", static_url_path="")
CORS(app)

translator = Translator()

@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

@app.route("/translate", methods=["POST"])
def translate():
    try:
        data = request.get_json()

        text = data.get("text", "").strip()
        target = data.get("target", "en")

        if not text:
            return jsonify({"error": "No text provided"}), 400

        result = translator.translate(text, dest=target)

        return jsonify({
            "translated": result.text,
            "detected_language": result.src
        }), 200

    except Exception as e:
        print(f"Translation error: {str(e)}")
        return jsonify({"error": f"Translation failed: {str(e)}"}), 500

if __name__ == "__main__":
    print("✅ Flask app starting...")
    print(f"📁 Static folder: {app.static_folder}")
    app.run(debug=True, host="0.0.0.0", port=5000)