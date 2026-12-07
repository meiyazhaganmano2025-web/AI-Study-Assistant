
const userMessage = document.getElementById("userMessage");
const sendBtn = document.getElementById("sendBtn");
const chatMessages = document.getElementById("chatMessages");


// ADD CHAT MESSAGE

function addMessage(message, className) {
    const messageDiv = document.createElement("div");

    messageDiv.className = `message ${className}`;
    messageDiv.textContent = message;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    saveChatHistory();

    return messageDiv;
}


// SAVE CHAT HISTORY

function saveChatHistory() {
    const messages = [];

    chatMessages.querySelectorAll(".message").forEach((msg, index) => {
        if (index === 0 && msg.textContent.startsWith("Hello!")) {
            return;
        }

        if (msg.textContent === "AI is thinking...") {
            return;
        }

        messages.push({
            text: msg.textContent,
            className: msg.className
        });
    });

    localStorage.setItem("studyChatHistory", JSON.stringify(messages));
}


// DOUBT SOLVER

async function sendMessage() {
    const message = userMessage.value.trim();

    if (!message) {
        alert("Please enter your question.");
        return;
    }

    userMessage.value = "";
    sendBtn.disabled = true;
    sendBtn.textContent = "Thinking...";

    addMessage(message, "user-message");

    const loadingMessage = addMessage(
        "AI is thinking...",
        "ai-message"
    );

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message })
        });

        const data = await response.json();

        loadingMessage.remove();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "AI response failed.");
        }

        const aiReply = addMessage(data.reply, "ai-message");

        aiReply.innerHTML = "";
        aiReply.appendChild(formatAIAnswer(data.reply));

        saveChatHistory();
        animateAIAnswer(aiReply);

    } catch (error) {
        loadingMessage.textContent = "Sorry! " + error.message;
        saveChatHistory();

    } finally {
        sendBtn.disabled = false;
        sendBtn.textContent = "Send ↗";
        userMessage.focus();
    }
}


sendBtn.addEventListener("click", sendMessage);

userMessage.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});


// AI NOTES GENERATOR

const notesTopic = document.getElementById("notesTopic");
const generateNotesBtn = document.getElementById("generateNotesBtn");
const notesResult = document.getElementById("notesResult");


async function generateNotes() {
    const topic = notesTopic.value.trim();

    if (!topic) {
        alert("Please enter a study topic.");
        return;
    }

    generateNotesBtn.disabled = true;
    generateNotesBtn.textContent = "Generating...";
    notesResult.textContent = "AI is preparing your study notes...";

    try {
        const response = await fetch("/api/notes", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Notes generation failed.");
        }

        notesResult.innerHTML = "";
        notesResult.appendChild(formatAIAnswer(data.notes));

        animateAIAnswer(notesResult);

    } catch (error) {
        notesResult.textContent = "Sorry! " + error.message;
    } finally {
        generateNotesBtn.disabled = false;
        generateNotesBtn.textContent = "Generate Notes ↗";
    }
}


generateNotesBtn.addEventListener("click", generateNotes);


// AI QUIZ GENERATOR

const quizTopic = document.getElementById("quizTopic");
const generateQuizBtn = document.getElementById("generateQuizBtn");
const quizResult = document.getElementById("quizResult");


async function generateQuiz() {
    const topic = quizTopic.value.trim();

    if (!topic) {
        alert("Please enter a quiz topic.");
        return;
    }

    generateQuizBtn.disabled = true;
    generateQuizBtn.textContent = "Generating...";
    quizResult.textContent = "AI is preparing your quiz...";

    try {
        const response = await fetch("/api/quiz", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Quiz generation failed.");
        }

        quizResult.innerHTML = "";
        quizResult.appendChild(formatAIAnswer(data.quiz));

        animateAIAnswer(quizResult);

    } catch (error) {
        quizResult.textContent = "Sorry! " + error.message;
    } finally {
        generateQuizBtn.disabled = false;
        generateQuizBtn.textContent = "Generate Quiz ↗";
    }
}


generateQuizBtn.addEventListener("click", generateQuiz);


// AI SUMMARIZER

const summaryText = document.getElementById("summaryText");
const summarizeBtn = document.getElementById("summarizeBtn");
const summaryResult = document.getElementById("summaryResult");


async function summarizeContent() {
    const text = summaryText.value.trim();

    if (!text) {
        alert("Please enter some content to summarize.");
        return;
    }

    summarizeBtn.disabled = true;
    summarizeBtn.textContent = "Summarizing...";
    summaryResult.textContent = "AI is preparing your summary...";

    try {
        const response = await fetch("/api/summarize", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Summarization failed.");
        }

        summaryResult.innerHTML = "";
        summaryResult.appendChild(formatAIAnswer(data.summary));

        animateAIAnswer(summaryResult);

    } catch (error) {
        summaryResult.textContent = "Sorry! " + error.message;
    } finally {
        summarizeBtn.disabled = false;
        summarizeBtn.textContent = "Summarize ↗";
    }
}


summarizeBtn.addEventListener("click", summarizeContent);


// LOAD CHAT HISTORY

function loadChatHistory() {
    const savedHistory = JSON.parse(
        localStorage.getItem("studyChatHistory") || "[]"
    );

    savedHistory.forEach((item) => {
        const messageDiv = document.createElement("div");

        messageDiv.className = item.className;
        messageDiv.textContent = item.text;

        chatMessages.appendChild(messageDiv);
    });

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


loadChatHistory();


// CLEAR CHAT HISTORY

const clearHistoryBtn = document.getElementById("clearHistoryBtn");

clearHistoryBtn.addEventListener("click", () => {
    const confirmClear = confirm("Are you sure you want to clear chat history?");

    if (confirmClear) {
        localStorage.removeItem("studyChatHistory");

        chatMessages.innerHTML = `
            <div class="message ai-message">
                Hello! 👋 I'm your AI Study Assistant. What would you like to learn today?
            </div>
        `;
    }
});


// AI FLASHCARD GENERATOR

const flashcardTopic = document.getElementById("flashcardTopic");
const generateFlashcardsBtn = document.getElementById("generateFlashcardsBtn");
const flashcardResult = document.getElementById("flashcardResult");

let flashcards = [];
let currentFlashcard = 0;
let showAnswer = false;


function displayFlashcard() {
    const card = flashcards[currentFlashcard];

    flashcardResult.innerHTML = "";

    const cardBox = document.createElement("div");
    cardBox.className = "flashcard";

    const label = document.createElement("span");
    label.className = "flashcard-label";
    label.textContent = showAnswer ? "ANSWER" : "QUESTION";

    const content = document.createElement("h3");
    content.textContent = showAnswer ? card.answer : card.question;

    const flipText = document.createElement("p");
    flipText.textContent = "Click card to flip ↻";

    cardBox.append(label, content, flipText);

    cardBox.addEventListener("click", () => {
        showAnswer = !showAnswer;
        displayFlashcard();
    });

    const navigation = document.createElement("div");
    navigation.className = "flashcard-navigation";

    const previousBtn = document.createElement("button");
    previousBtn.textContent = "← Previous";
    previousBtn.disabled = currentFlashcard === 0;

    previousBtn.addEventListener("click", () => {
        currentFlashcard--;
        showAnswer = false;
        displayFlashcard();
    });

    const nextBtn = document.createElement("button");
    nextBtn.textContent = "Next →";
    nextBtn.disabled = currentFlashcard === flashcards.length - 1;

    nextBtn.addEventListener("click", () => {
        currentFlashcard++;
        showAnswer = false;
        displayFlashcard();
    });

    const count = document.createElement("span");
    count.className = "flashcard-count";
    count.textContent = `${currentFlashcard + 1} / ${flashcards.length}`;

    navigation.append(previousBtn, count, nextBtn);


    // FLASHCARD PROGRESS BAR

    const progressContainer = document.createElement("div");
    progressContainer.className = "flashcard-progress";

    const progressBar = document.createElement("div");
    progressBar.className = "flashcard-progress-fill";

    progressBar.style.width =
        `${((currentFlashcard + 1) / flashcards.length) * 100}%`;

    progressContainer.appendChild(progressBar);
    flashcardResult.appendChild(progressContainer);


    flashcardResult.append(cardBox, navigation);

    animateAIAnswer(flashcardResult);
}


generateFlashcardsBtn.addEventListener("click", async () => {
    const topic = flashcardTopic.value.trim();

    if (!topic) {
        alert("Please enter a study topic!");
        return;
    }

    generateFlashcardsBtn.disabled = true;
    generateFlashcardsBtn.textContent = "Generating...";

    flashcardResult.textContent = "AI is creating your flashcards...";

    try {
        const response = await fetch("/api/flashcards", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ topic })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Generation failed");
        }

        flashcards = data.flashcards;
        currentFlashcard = 0;
        showAnswer = false;

        displayFlashcard();

    } catch (error) {
        flashcardResult.textContent = "Unable to generate flashcards. Please try again.";
        console.error(error);

    } finally {
        generateFlashcardsBtn.disabled = false;
        generateFlashcardsBtn.textContent = "Generate Flashcards ↗";
    }
});


// FORMAT AI ANSWERS

function formatAIAnswer(text) {
    const container = document.createElement("div");
    container.className = "formatted-answer";

    const lines = text.split("\n");

    lines.forEach((line) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = line;
        container.appendChild(paragraph);
    });

    return container;
}


// AI ANSWER REVEAL ANIMATION

function animateAIAnswer(element) {
    element.style.animation = "none";

    void element.offsetWidth;

    element.style.animation = "answerReveal 0.7s ease both";
}
