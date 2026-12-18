import { GoogleGenerativeAI } from '@google/generative-ai';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function getApiKey() {
    if (typeof Netlify !== 'undefined' && Netlify.env) {
        return Netlify.env.get('GEMINI_API_KEY');
    }
    return process.env.GEMINI_API_KEY;
}

export async function generateGeminiContent(prompt) {
    const apiKey = getApiKey();
    if (!apiKey) {
        throw new Error('GEMINI_API_KEY 환경변수가 설정되지 않았습니다.');
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
    const errors = [];

    for (const modelName of models) {
        let attempts = 0;
        const maxAttempts = 3;

        while (attempts < maxAttempts) {
            attempts++;
            try {
                console.log(`[Gemini] Attempting generation with model: ${modelName} (Attempt ${attempts}/${maxAttempts})...`);
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    generationConfig: { responseMimeType: 'application/json' },
                });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                let text = response.text();

                text = text.replace(/```json/gi, '').replace(/```/g, '').trim();

                const startIndex = text.indexOf('{');
                const endIndex = text.lastIndexOf('}');
                if (startIndex !== -1 && endIndex !== -1) {
                    text = text.substring(startIndex, endIndex + 1);
                }

                const jsonResult = JSON.parse(text);
                console.log(`[Gemini] Successfully generated and parsed content using model: ${modelName}!`);
                return jsonResult;
            } catch (err) {
                const errMessage = err.message || '';
                const isRateLimit =
                    errMessage.includes('429') ||
                    errMessage.toLowerCase().includes('quota') ||
                    errMessage.toLowerCase().includes('rate limit') ||
                    errMessage.toLowerCase().includes('too many requests');

                console.error(`[Gemini] Model ${modelName} failed on attempt ${attempts}:`, errMessage);

                if (isRateLimit && attempts < maxAttempts) {
                    const delay = attempts === 1 ? 3000 : 5000;
                    await sleep(delay);
                } else {
                    errors.push(`${modelName} (Attempt ${attempts}/${maxAttempts}): ${errMessage}`);
                    break;
                }
            }
        }
    }

    throw new Error(`모든 AI 모델 호출 실패:\n- ${errors.join('\n- ')}`);
}
