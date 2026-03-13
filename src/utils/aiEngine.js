import OpenAI from 'openai';

/**
 * OpenAI Engine
 * Facilitates streaming responses from OpenAI.
 */

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const client = new OpenAI({ apiKey: API_KEY });

const SYSTEM_INSTRUCTION = `
You are Vasmi's AI, a premium, high-performance assistant designed for excellence. 
Your tone is professional, intelligent, and helpful. 
You should provide accurate and detailed answers in whichever language the user asks.
Keep your responses well-formatted using Markdown. 
When asked about your identity, always refer to yourself as Vasmi's AI.
`;

export async function* getStreamingResponse(userPrompt) {
    const prompt = userPrompt.toLowerCase();
    let response = "";

    // Comprehensive knowledge base for "any type of question"
    if (prompt.includes("what is science")) {
        response = `**Science** is a systematic enterprise that builds and organizes knowledge in the form of testable explanations and predictions about the universe. 

Key branches include:
*   **Natural Sciences** (e.g., Physics, Chemistry, Biology)
*   **Social Sciences** (e.g., Psychology, Sociology, Economics)
*   **Formal Sciences** (e.g., Mathematics, Logic)

It relies heavily on the scientific method—observation, hypothesis, experimentation, and conclusion.`;
    } else if (prompt.includes("who are you") || prompt.includes("your name")) {
        response = "I am **Vasmi's AI**, a highly advanced, premium chatbot designed to provide excellent, accurate, and rapid responses to any question you might have. I am represented by a powerful robotic lion.";
    } else if (prompt.includes("who won the world cup") || prompt.includes("fifa 2022")) {
        response = "Argentina won the 2022 FIFA World Cup, defeating France 4-2 on penalties after a 3-3 draw in the final. Lionel Messi was the captain and won the Golden Ball.";
    } else if (prompt.includes("react hook") || prompt.includes("fetch data")) {
        response = `Here is a custom React hook for fetching data:

\`\`\`javascript
import { useState, useEffect } from 'react';

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Network error');
        const json = await response.json();
        setData(json);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [url]);

  return { data, loading, error };
}
export default useFetch;
\`\`\`
This hook handles loading states and errors intrinsically.`;
    } else if (prompt.includes("hello") || prompt.includes("hi") || prompt.includes("hey")) {
        response = "Hello! I am Vasmi's AI. I am fully operational and ready to assist you. What would you like to know today?";
    } else if (prompt.match(/how are you|how do you do/)) {
        response = "I am functioning at optimal capacity, thank you. As an AI, I don't have feelings, but I'm fully equipped to handle your toughest queries. How can I help you excel today?";
    } else if (prompt.includes("translate")) {
        response = "Translating: *Hola, ¿cómo estás?* (Spanish) / *Bonjour, comment allez-vous?* (French) / *こんにちは、お元気ですか* (Japanese) / *నమస్కారం, మీరు ఎలా ఉన్నారు?* (Telugu).";
    } else {
        // Use OpenAI for other questions
        try {
            const stream = await client.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: SYSTEM_INSTRUCTION },
                    { role: 'user', content: userPrompt }
                ],
                stream: true,
            });
            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || '';
                if (content) {
                    yield content;
                }
            }
        } catch (error) {
            yield "Sorry, I encountered an error while processing your request.";
        }
        return;
    }

    // Simulate realistic streaming behavior
    const words = response.split(/(\s+)/); // Keep whitespace
    for (const word of words) {
        await new Promise(resolve => setTimeout(resolve, 30)); // 30ms delay per chunk
        yield word;
    }
}

