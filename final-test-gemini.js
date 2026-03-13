import { GoogleGenerativeAI } from "@google/generative-ai";
import fetch from "node-fetch";

// We need to polyfill fetch for the generative-ai library in Node < 18 if needed,
// but let's assume Node 18+ is being used.
if (!globalThis.fetch) {
    globalThis.fetch = fetch;
}

const API_KEY = "AIzaSyDk9reZ8AtrseQuZKdEhGvndV6SpnIvJks";
const genAI = new GoogleGenerativeAI(API_KEY);

async function testGemini() {
    console.log("Starting Gemini API Test...");
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
        console.log("Model initialized. Sending prompt: 'What is science?'");

        const result = await model.generateContentStream("What is science? Explain in 2 sentences.");

        console.log("Receiving stream...");
        for await (const chunk of result.stream) {
            process.stdout.write(chunk.text());
        }
        console.log("\n\nTest Complete: SUCCESS");
    } catch (error) {
        console.error("\n\nTest Complete: FAILED", error.message);
        if (error.status) {
            console.error("HTTP Status:", error.status);
        }
    }
}

testGemini();
