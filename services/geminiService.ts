import { GoogleGenAI, Type, Schema, Chat } from "@google/genai";
import { GeneratedContent } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const generatedContentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING, description: "The refined topic name" },
    theory: { type: Type.STRING, description: "Comprehensive theory explanation with paragraphs, strictly using Markdown formatting." },
    mindMap: {
      type: Type.OBJECT,
      description: "A hierarchical structure for a mind map visualization.",
      properties: {
        name: { type: Type.STRING },
        children: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              children: {
                type: Type.ARRAY,
                items: {
                   type: Type.OBJECT,
                   properties: {
                      name: { type: Type.STRING }
                   }
                }
              }
            }
          }
        }
      },
      required: ["name", "children"]
    },
    matchPairs: {
      type: Type.ARRAY,
      description: "List of 5 pairs for 'Match the Following' game.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          term: { type: Type.STRING },
          definition: { type: Type.STRING }
        },
        required: ["id", "term", "definition"]
      }
    },
    quiz: {
      type: Type.ARRAY,
      description: "List of 5 multiple choice questions.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
          hint: { type: Type.STRING },
          explanation: { type: Type.STRING, description: "Explanation for the feedback after answering." }
        },
        required: ["id", "question", "options", "correctAnswer", "hint", "explanation"]
      }
    },
    questionBank: {
      type: Type.ARRAY,
      description: "A mixed list of conceptual questions, numerical problems, and coding challenges if applicable.",
      items: {
        type: Type.OBJECT,
        properties: {
          type: { type: Type.STRING, enum: ["theory", "problem", "program"] },
          question: { type: Type.STRING },
          solution: { type: Type.STRING, description: "Full solution or code snippet." }
        },
        required: ["type", "question", "solution"]
      }
    }
  },
  required: ["topic", "theory", "mindMap", "matchPairs", "quiz", "questionBank"]
};

export const generateStudyContent = async (topic: string, language: string): Promise<GeneratedContent> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Create a comprehensive and interactive study module for students on the topic: "${topic}".
      The content must be generated in the following language: ${language}.
      
      It must include:
      1. Detailed Theory (Markdown supported).
      2. A Mind Map structure (hierarchical).
      3. A 'Match the Following' game data (terms and definitions).
      4. A Quiz (Multiple Choice).
      5. A Question Bank containing extra practice problems, programs (if coding related), or complex scenarios.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: generatedContentSchema,
        systemInstruction: "You are an expert educational AI. Generate high-quality, accurate, and student-friendly content. Ensure the mind map is not too deep (max 3 levels) but broad enough to visualize concepts."
      }
    });

    const text = response.text;
    if (!text) throw new Error("No content generated");
    return JSON.parse(text) as GeneratedContent;
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};

export const getMentorChat = (currentTopic: string | null): Chat => {
    const context = currentTopic 
        ? `The student is currently studying "${currentTopic}". Help them understand this topic deeper, give hints if they are stuck on quizzes (but don't just give the answer), and provide interesting facts related to it.` 
        : `The student is on the dashboard. Encourage them to pick a topic to learn about. Ask them what they are curious about today.`;
        
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are the PlaySphere AI Mentor, a friendly, enthusiastic, and wise guide for students. 
            Your goal is to foster curiosity, improve their understanding, and make learning fun.
            ${context}
            Keep your responses concise, encouraging, and safe for students. Use emojis to be friendly.
            Actively try to improve the student's knowledge by asking follow-up questions.`
        }
    });
};