import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAIComment = async (videoDescription: string, tags: string[]): Promise<string> => {
  try {
    const prompt = `
      Você é um usuário da rede social "Loopi" (similar ao TikTok).
      Gere um comentário curto, engraçado, autêntico e em português do Brasil para um vídeo com a seguinte descrição: "${videoDescription}" e tags: ${tags.join(', ')}.
      Use gírias da internet, emojis e mantenha o tom casual. Máximo de 2 frases.
      Não use aspas na resposta.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 1.2, // High creativity
        topP: 0.9,
      }
    });

    return response.text || "Esse vídeo é top! 🔥";
  } catch (error) {
    console.error("Erro ao gerar comentário com IA:", error);
    return "Muito bom! 👏👏";
  }
};

export const generateVideoAnalysis = async (description: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analise a vibe deste vídeo baseado na descrição: "${description}". Dê uma nota de "Potencial Viral" de 0 a 100 e explique por que em uma frase curta e divertida.`,
        });
        return response.text || "Analisando... Vibe indescritível! ✨";
    } catch (error) {
        return "Erro na análise Loopi IA.";
    }
}