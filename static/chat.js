async function sendMessage() {
  const messageInput = document.getElementById("message");
  const chatBox = document.getElementById("chat-box");

  const message = messageInput.value.trim();
  if (!message) return;

  // 1️⃣ Ajouter le message de l'utilisateur immédiatement
  const userMsg = document.createElement("div");
  userMsg.className = "message user";
  userMsg.textContent = "👤 " + message;
  chatBox.appendChild(userMsg);
  chatBox.scrollTop = chatBox.scrollHeight;

  messageInput.value = "";

  try {
    // 2️⃣ Ajouter le message "typing..." du bot
    const botTyping = document.createElement("div");
    botTyping.className = "message bot";
    botTyping.textContent = "🤖 typing...";
    chatBox.appendChild(botTyping);
    chatBox.scrollTop = chatBox.scrollHeight;

    // 3️⃣ Appel au backend
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await response.json();

    // 4️⃣ Supprimer "typing..."
    botTyping.remove();

    // 5️⃣ Petite pause avant de commencer à taper
    await new Promise(r => setTimeout(r, 500)); // 0.5 seconde de pause

    // 6️⃣ Afficher la réponse du bot lettre par lettre
    await typeBotResponse(data.response, chatBox);

  } catch (error) {
    console.error("Erreur:", error);
    botTyping.textContent = "🤖 Error: Could not get response";
  }
}

// Fonction pour afficher le texte du bot progressivement
async function typeBotResponse(text, chatBox) {
  const botMsg = document.createElement("div");
  botMsg.className = "message bot";
  chatBox.appendChild(botMsg);

  for (let i = 0; i < text.length; i++) {
    botMsg.textContent = "🤖 " + text.slice(0, i + 1);
    chatBox.scrollTop = chatBox.scrollHeight;
    await new Promise(r => setTimeout(r, 30)); // 30ms entre chaque lettre
  }
}
