const socket = io();

const form = document.getElementById("chat-form");
const username = document.getElementById("username");
const message = document.getElementById("message");
const messages = document.getElementById("messages");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const user = username.value.trim();
    const text = message.value.trim();

    if (user === "" || text === "") {
        return;
    }

    socket.emit("chat message", {
        username: user,
        message: text
    });

    message.value = "";
});

socket.on("chat message", function(data) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");

    messageDiv.innerHTML = `
        <div class="username">
            ${data.username}
        </div>

        <div>
            ${data.message}
        </div>
    `;

    messages.appendChild(messageDiv);

    messages.scrollTop = messages.scrollHeight;
});