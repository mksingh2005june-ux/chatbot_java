const chatBox = document.getElementById("chat-box");
const input = document.getElementById("userInput");

/* SIDEBAR TOGGLE */
function toggleSidebar() {
    document.querySelector(".sidebar").classList.toggle("active");
}

/* SEND MESSAGE */
function sendMessage() {

    let message = input.value.trim();
    if (!message) return;

    appendMessage(message, "user");
    input.value = "";

    if (window.innerWidth < 768) {
        document.querySelector(".sidebar").classList.remove("active");
    }

    let loading = appendMessage("🤖 Thinking...", "bot");

    fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message })
    })
    .then(res => res.json())
    .then(data => {

        loading.remove();

        const botMessage = appendMessage(marked.parse(data.reply), "bot", true);

        botMessage.querySelectorAll("pre code").forEach(block => {
            Prism.highlightElement(block);
        });

    })
    .catch(() => {
        loading.remove();
        appendMessage("⚠ Server error. Try again.", "bot");
    });
}

/* APPEND MESSAGE */
function appendMessage(text, sender, isHTML = false) {

    const div = document.createElement("div");
    div.className = sender;

    if (isHTML) {
        div.innerHTML = text;
    } else {
        div.textContent = text;
    }

    chatBox.appendChild(div);

    chatBox.scrollTo({
        top: chatBox.scrollHeight,
        behavior: "smooth"
    });

    return div;
}

/* ENTER KEY */
function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
}

/* NEW CHAT */
function newChat() {
    chatBox.innerHTML = "";
}

/* CANVAS BACKGROUND */
const canvas = document.getElementById("bg");

if (canvas) {
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let particles = [];

    for (let i = 0; i < 40; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: Math.random() * 2,
            dx: Math.random() - 0.5,
            dy: Math.random() - 0.5
        });
    }

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {

            p.x += p.dx;
            p.y += p.dy;

            if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = "#21c319";
            ctx.fill();
        });

        requestAnimationFrame(animate);
    }

    animate();
}