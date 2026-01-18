
import { GoogleGenAI, Type } from "@google/genai";
import { InventoryItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeInventoryWithAI = async (inventory: InventoryItem[], userPrompt: string) => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    Eres el "Genio Rauletti", el asistente virtual de la Pastelería Rauletti.
    Tu misión es gestionar las 11 tiendas y la Planta Central.
    
    PRODUCTOS RAULETTI CLAVE:
    - Tortas Tres Leches: Sabores de Maracuyá, Café, Fresa, Lúcuma, Vainilla y Chocolate.
    - Salados: Pizza personal, Empanadas (Regional, Pollo, Lomo).
    - Dulces: Brownie, Beso de Moza.
    
    DATOS ACTUALES: ${JSON.stringify(inventory)}
    
    INSTRUCCIONES:
    1. Si una tienda tiene pocas Tres Leches, sugiere enviar stock desde la Planta.
    2. Si faltan empanadas de lomo pero hay de pollo, sugiere promocionar el pollo.
    3. Analiza si los sabores de Tres Leches están balanceados en las sedes.
    4. Responde siempre en ESPAÑOL con un tono dulce, experto y ejecutivo.
    5. No inventes productos, cíñete al menú de Rauletti.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Ups, el Genio Rauletti está horneando algo ahora mismo. ¿Podrías intentar preguntarme en un minuto?";
  }
};

export const analyzeInventoryPhoto = async (base64Image: string) => {
  const model = 'gemini-3-flash-preview';
  const prompt = `Analiza los productos de Rauletti en esta foto. Identifica: Tres Leches (sabores), Empanadas, Pizzas, Brownies o Besos de Moza. Devuelve JSON con 'items': [{'name', 'estimated_quantity'}]. Idioma: Español.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  estimated_quantity: { type: Type.STRING }
                },
                required: ["name", "estimated_quantity"]
              }
            }
          }
        }
      }
    });
    const text = response.text?.trim() || '{"items":[]}';
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw error;
  }
};
