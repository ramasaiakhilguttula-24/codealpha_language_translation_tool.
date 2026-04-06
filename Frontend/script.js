// ✅ Load voices safely (with feature detection)
let voices = [];

if ("speechSynthesis" in window) {
    speechSynthesis.onvoiceschanged = () => {
        voices = speechSynthesis.getVoices();
        console.log("Voices loaded:", voices);
    };
} else {
    console.warn("speechSynthesis not supported in this browser.");
}

// 🌍 Language map
const langMap = {
    "en": "en-US",
    "te": "te-IN",
    "hi": "hi-IN",
    "fr": "fr-FR",
    "es": "es-ES"
};

// 🔄 Translate Function
async function translateText() {
    let text = document.getElementById("inputText").value;
    let target = document.getElementById("targetLang").value;

    let loading = document.getElementById("loading");
    loading.classList.remove("hidden");

    try {
        let response = await fetch("/translate", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ text, target })
        });

        let data = await response.json();

        if (data.error) {
            alert(data.error);
        } else {
            document.getElementById("outputText").value = data.translated;
            document.getElementById("detectedLang").innerText =
                "Detected Language: " + data.detected_language;
        }

    } catch (err) {
        alert("Error occurred");
        console.log(err);
    }

    loading.classList.add("hidden");
}

// 📋 Copy Function
function copyText() {
    let text = document.getElementById("outputText");
    text.select();
    document.execCommand("copy");
}

// 🔊 Text-to-Speech for translated output
function speakText() {
    let text = document.getElementById("outputText").value;
    let targetLang = document.getElementById("targetLang").value;

    if (!text) {
        alert("No text to speak");
        return;
    }

    // Cancel any previous speech
    window.speechSynthesis.cancel();

    let speech = new SpeechSynthesisUtterance(text);

    // Language mapping
    const langMap = {
        "en": "en-US",
        "te": "te-IN",
        "hi": "hi-IN",
        "fr": "fr-FR",
        "es": "es-ES"
    };

    speech.lang = langMap[targetLang] || "en-US";

    // Wait for voices to load properly
    let voices = speechSynthesis.getVoices();

    if (voices.length === 0) {
        // Retry after voices load
        speechSynthesis.onvoiceschanged = () => {
            let voices = speechSynthesis.getVoices();
            speech.voice = voices.find(v => v.lang === speech.lang) || voices[0];
            speechSynthesis.speak(speech);
        };
    } else {
        speech.voice = voices.find(v => v.lang === speech.lang) || voices[0];
        speechSynthesis.speak(speech);
    }

    // Debug logs
    speech.onstart = () => console.log("✅ Speech started");
    speech.onend = () => console.log("✅ Speech ended");
    speech.onerror = (e) => console.log("❌ Speech error:", e);
}
// ⬇ Download Function
function downloadText() {
    let text = document.getElementById("outputText").value;
    let blob = new Blob([text], { type: "text/plain" });

    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "translation.txt";
    link.click();
}

// 🎤 Voice Input (speech-to-text for input box)
function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Speech recognition is not supported in this browser.");
        console.warn("SpeechRecognition API not available.");
        return;
    }

    let recognition = new SpeechRecognition();

    // Optional: improve UX
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = function(event) {
        document.getElementById("inputText").value =
            event.results[0][0].transcript;
    };

    recognition.onerror = function(event) {
        console.error("Speech recognition error:", event.error);
        alert("Speech recognition error: " + event.error);
    };

    recognition.start();
}