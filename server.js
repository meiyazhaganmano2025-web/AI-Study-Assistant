require("dotenv").config();

const express = require("express");
const Groq = require("groq-sdk");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// AI Chat API
app.post("/api/chat", async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter your question."
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are a friendly AI Study Assistant. Explain topics clearly in simple English. Help students understand concepts with examples."
                },
                {
                    role: "user",
                    content: message
                }
            ],
model: "openai/gpt-oss-120b"
        });

        res.json({
            success: true,
            reply: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Groq API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "AI response failed. Please try again."
        });
    }
});

// AI Notes Generator API
app.post("/api/notes", async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a topic."
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an expert study notes generator. Create clear and well-organized study notes in simple English. Include headings, definitions, important points and examples."
                },
                {
                    role: "user",
                    content: `Generate detailed study notes about: ${topic}`
                }
            ],
            model: "openai/gpt-oss-120b"
        });

        res.json({
            success: true,
            notes: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Notes API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Notes generation failed. Please try again."
        });
    }
});

// AI Quiz Generator API
app.post("/api/quiz", async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a topic."
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an expert quiz generator. Create exactly 5 multiple-choice questions about the given topic. Each question must have 4 options (A, B, C, D) and one correct answer. Use simple English. Clearly show the correct answer after each question."
                },
                {
                    role: "user",
                    content: `Create a quiz about: ${topic}`
                }
            ],
            model: "openai/gpt-oss-120b"
        });

        res.json({
            success: true,
            quiz: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Quiz API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Quiz generation failed. Please try again."
        });
    }
});

// AI Summarizer API
app.post("/api/summarize", async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter some text to summarize."
            });
        }

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: "You are an expert text summarizer. Summarize the given content in simple English. Include only the important points and preserve the original meaning."
                },
                {
                    role: "user",
                    content: `Summarize this content:\n\n${text}`
                }
            ],
            model: "openai/gpt-oss-120b"
        });

        res.json({
            success: true,
            summary: completion.choices[0].message.content
        });

    } catch (error) {
        console.error("Summarizer API Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Summarization failed. Please try again."
        });
    }
});

// Health Check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "AI Study Assistant Server Running!"
    });
});

// AI Flashcard Generator API

app.post("/api/flashcards", async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic) {
            return res.status(400).json({
                success: false,
                message: "Please enter a topic"
            });
        }

        const response = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
            messages: [
                {
                    role: "system",
                    content: `Create exactly 10 educational flashcards.
                    Return only valid JSON in this format:
                    {
                        "flashcards": [
                            {
                                "question": "Question here",
                                "answer": "Answer here"
                            }
                        ]
                    }
                    Do not include markdown or extra text.`
                },
                {
                    role: "user",
                    content: `Create flashcards about ${topic}`
                }
            ]
        });

        const result = JSON.parse(
            response.choices[0].message.content
        );

        res.json({
            success: true,
            flashcards: result.flashcards
        });

    } catch (error) {
        console.error("Flashcard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to generate flashcards"
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});