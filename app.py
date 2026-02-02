from flask import Flask, request, jsonify, render_template
import requests

app = Flask(__name__)

HUGGINGFACE_API_KEY = "TA_CLE_API_ICI"
ROUTER_URL = "https://router.huggingface.co/api/chat"

headers = {
    "Authorization": f"Bearer {HUGGINGFACE_API_KEY}",
    "Content-Type": "application/json"
}

# petites réponses fixes pour cohérence
chatbot_memory = {
    "hello": "Hello",
    "how are you ?": "I am fine",
    "what's your name ?": "I'm just a robot",
    "can you explain flask to me ?": "Flask is a lightweight web framework for Python."
}

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    user_message = request.json.get("message", "").strip().lower()

    # Première option : si connu, on renvoie la réponse fixe
    if user_message in chatbot_memory:
        return jsonify({"response": chatbot_memory[user_message]})

    # Sinon, on envoie à Hugging Face
    payload = {
        "model": "facebook/blenderbot-90M",
        "input": user_message,
        "options": {"wait_for_model": True}
    }

    try:
        response = requests.post(ROUTER_URL, headers=headers, json=payload, timeout=60)
        if response.status_code != 200 or not response.content:
            return jsonify({"response": "⏳ Le modèle se charge, réessaie."})
        result = response.json()
        print("HF RESPONSE:", result)
        text = result.get("generated_text", "I don't understand.")
        return jsonify({"response": text})
    except Exception as e:
        return jsonify({"response": f"❌ Erreur serveur : {str(e)}"})

if __name__ == "__main__":
    import os
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=True)
