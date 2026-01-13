import React from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { Eye, EyeOff } from 'lucide-react';

export const Settings = () => {
    const { apiKey, baseUrl, llmProvider, model, updateSettings } = useSettingsStore();
    const [showKey, setShowKey] = React.useState(false);

    return (
        <div className="max-w-2xl mx-auto p-6 space-y-8">
            <div className="space-y-2">
                <h2 className="text-2xl font-bold text-zinc-100">Settings</h2>
                <p className="text-zinc-400">Configure your AI provider to enable Analysis and Polishing features.</p>
            </div>

            <div className="space-y-6 bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">

                {/* Provider Selection */}
                <div className="grid gap-2">
                    <label className="text-sm font-medium text-zinc-300">LLM Provider</label>
                    <select
                        value={llmProvider}
                        onChange={(e) => updateSettings({ llmProvider: e.target.value as any })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                        <option value="openai">OpenAI Compatible (Default)</option>
                        <option value="custom">Custom Endpoint</option>
                    </select>
                </div>

                {/* Base URL */}
                <div className="grid gap-2">
                    <label className="text-sm font-medium text-zinc-300">Base URL</label>
                    <input
                        type="text"
                        value={baseUrl}
                        onChange={(e) => updateSettings({ baseUrl: e.target.value })}
                        placeholder="https://api.openai.com/v1"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                </div>

                {/* API Key */}
                <div className="grid gap-2">
                    <label className="text-sm font-medium text-zinc-300">API Key</label>
                    <div className="relative">
                        <input
                            type={showKey ? "text" : "password"}
                            value={apiKey}
                            onChange={(e) => updateSettings({ apiKey: e.target.value })}
                            placeholder="sk-..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none pr-10"
                        />
                        <button
                            onClick={() => setShowKey(!showKey)}
                            className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300"
                        >
                            {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                {/* Model Name */}
                <div className="grid gap-2">
                    <label className="text-sm font-medium text-zinc-300">Model Name</label>
                    <input
                        type="text"
                        value={model}
                        onChange={(e) => updateSettings({ model: e.target.value })}
                        placeholder="gpt-4-turbo"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                </div>

            </div>
        </div>
    );
};
