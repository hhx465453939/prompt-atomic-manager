import type { Settings } from '../types';

interface AnalysisResult {
    modules: {
        name: string;
        content: string;
        description: string;
        tags: string[];
        parameters: {
            key: string;
            label: string;
            defaultValue: string;
        }[];
    }[];
}

export const analyzePrompt = async (text: string, settings: Settings): Promise<AnalysisResult> => {
    const systemPrompt = `
    You are an expert Prompt Engineer. 
    Analyze the following prompt and split it into functional "Modules" (atoms).
    For each module, identify:
    1. A short, descriptive Name.
    2. The Content (replace variable parts with {{key}} placeholders).
    3. Tags (e.g., Role, Instruction, Constraint, Example).
    4. Parameters (variables found in the text).
    
    Return ONLY valid JSON in the following format:
    {
      "modules": [
        {
          "name": "...",
          "content": "...",
          "description": "...",
          "tags": ["..."],
          "parameters": [
            { "key": "time", "label": "Time Period", "defaultValue": "today" }
          ]
        }
      ]
    }
  `;

    try {
        const response = await fetch(`${settings.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${settings.apiKey}`
            },
            body: JSON.stringify({
                model: settings.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: text }
                ],
                temperature: 0.1,
                response_format: { type: "json_object" }
            })
        });

        if (!response.ok) {
            throw new Error(`LLM API Error: ${response.statusText}`);
        }

        const data = await response.json();
        const resultText = data.choices[0].message.content;
        return JSON.parse(resultText);

    } catch (error) {
        console.error("Analysis Failed", error);
        throw error;
    }
};

export const polishPrompt = async (text: string, settings: Settings, mode: 'instruction' | 'role' = 'instruction'): Promise<string> => {
    const instructionPrompt = "Refine the following prompt to be more precise, concise, and effective. Improve clarity and remove ambiguity.";
    const rolePrompt = "Rewrite the following prompt to encompass a specific, high-capability expert persona suitable for this task. Enrich it with professional context.";

    const system = mode === 'instruction' ? instructionPrompt : rolePrompt;

    try {
        const response = await fetch(`${settings.baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${settings.apiKey}`
            },
            body: JSON.stringify({
                model: settings.model,
                messages: [
                    { role: 'system', content: system },
                    { role: 'user', content: text }
                ]
            })
        });

        if (!response.ok) throw new Error("Polish failed");

        const data = await response.json();
        return data.choices[0].message.content;

    } catch (e) {
        console.error(e);
        return text; // Fallback
    }
}
