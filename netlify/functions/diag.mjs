import { getApiKey } from '../../lib/gemini.mjs';

export default async () => {
    const apiKey = getApiKey();
    const diag = {
        apiKeyStatus: apiKey ? `LOADED (Length: ${apiKey.length})` : 'NOT LOADED',
        apiKeyPreview: apiKey ? `${apiKey.substring(0, 5)}...${apiKey.slice(-5)}` : 'NONE',
        models: [],
        error: null,
    };

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
        );
        const data = await response.json();
        if (data.models) {
            diag.models = data.models.map((m) => m.name);
        } else if (data.error) {
            diag.error = data.error.message;
        } else {
            diag.error = JSON.stringify(data);
        }
    } catch (err) {
        diag.error = err.message;
    }

    return Response.json(diag);
};

export const config = {
    path: '/api/diag',
    method: 'GET',
};
