import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyDk9reZ8AtrseQuZKdEhGvndV6SpnIvJks";
const genAI = new GoogleGenerativeAI(API_KEY);

async function test() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        const models = data.models || [];
        const validModels = models.filter(m => m.supportedGenerationMethods.includes("generateContent"));
        console.log("Valid Models for generateContent:");
        validModels.forEach(m => console.log(`- ${m.name} (${m.displayName})`));
    } catch (error) {
        console.error("Link failed:", error);
    }
}

test();
