import { useState, useMemo } from 'react';
import { usePromptStore } from '../../store/usePromptStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import type { PromptModule } from '../../types';
import { Search, Plus, X, ArrowUp, ArrowDown, Copy, Wand2, Loader2 } from 'lucide-react';
import { polishPrompt } from '../../services/llm';
import { clsx } from 'clsx';

export const PromptBuilder = () => {
    const { modules } = usePromptStore();
    const settings = useSettingsStore();

    const [selectedModules, setSelectedModules] = useState<PromptModule[]>([]);
    const [paramValues, setParamValues] = useState<Record<string, string>>({});
    const [activeTag, setActiveTag] = useState<string>('All');
    const [search, setSearch] = useState('');

    // Polishing state
    const [isPolishing, setIsPolishing] = useState(false);
    const [polishedText, setPolishedText] = useState('');
    const [polishMode, setPolishMode] = useState<'instruction' | 'role'>('instruction');

    // Filter Logic
    const allTags = useMemo(() => {
        const tags = new Set<string>(['All']);
        modules.forEach(m => m.tags.forEach(t => tags.add(t)));
        return Array.from(tags);
    }, [modules]);

    const filteredModules = modules.filter(m => {
        const matchesTag = activeTag === 'All' || m.tags.includes(activeTag);
        const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
        return matchesTag && matchesSearch;
    });

    // Builder Logic
    const addToCanvas = (module: PromptModule) => {
        // Clone to allow duplicates or independent parameterization?
        // For now, let's just add the module reference. 
        // If we want multiple instances of same module, we'd need a wrapper with unique ID.
        // Simplifying: Just add module.
        setSelectedModules([...selectedModules, module]);

        // Initialize default params
        const newParams = { ...paramValues };
        module.parameters.forEach(p => {
            if (!newParams[p.key]) newParams[p.key] = p.defaultValue;
        });
        setParamValues(newParams);
    };

    const removeFromCanvas = (index: number) => {
        const newSelected = [...selectedModules];
        newSelected.splice(index, 1);
        setSelectedModules(newSelected);
    };

    const moveModule = (index: number, direction: -1 | 1) => {
        if (index + direction < 0 || index + direction >= selectedModules.length) return;
        const newSelected = [...selectedModules];
        const temp = newSelected[index];
        newSelected[index] = newSelected[index + direction];
        newSelected[index + direction] = temp;
        setSelectedModules(newSelected);
    };

    // Preview Generation
    const generatedPrompt = useMemo(() => {
        return selectedModules.map(m => {
            let content = m.content;
            m.parameters.forEach(p => {
                const val = paramValues[p.key] || p.defaultValue;
                // Search and replace {{key}} or {{ key }} logic
                // Simple replace for now
                content = content.replace(new RegExp(`{{\\s*${p.key}\\s*}}`, 'g'), val);
            });
            return content;
        }).join('\n\n');
    }, [selectedModules, paramValues]);

    const handlePolish = async () => {
        if (!settings.apiKey) return alert("Configure API Key first");
        setIsPolishing(true);
        try {
            const result = await polishPrompt(generatedPrompt, settings, polishMode);
            setPolishedText(result);
        } catch (e) {
            alert("Polishing failed");
        } finally {
            setIsPolishing(false);
        }
    };

    return (
        <div className="flex h-full overflow-hidden">

            {/* LEFT: Library */}
            <div className="w-80 flex flex-col border-r border-zinc-800 bg-zinc-950/50">
                <div className="p-4 border-b border-zinc-800 space-y-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-zinc-500" size={16} />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search modules..."
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {allTags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => setActiveTag(tag)}
                                className={clsx(
                                    "px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors",
                                    activeTag === tag
                                        ? "bg-indigo-500 text-white"
                                        : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800"
                                )}
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {filteredModules.map(module => (
                        <div key={module.id} className="bg-zinc-900 border border-zinc-800 p-3 rounded-lg group hover:border-indigo-500/30 transition-all cursor-pointer" onClick={() => addToCanvas(module)}>
                            <div className="flex justify-between items-start">
                                <span className="font-medium text-zinc-200 text-sm">{module.name}</span>
                                <Plus size={14} className="text-zinc-500 opacity-0 group-hover:opacity-100" />
                            </div>
                            <p className="text-xs text-zinc-500 line-clamp-2 mt-1">{module.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* CENTER: Canvas & Params */}
            <div className="flex-1 flex flex-col min-w-0 border-r border-zinc-800">
                <div className="flex-1 overflow-y-auto p-6 space-y-6">

                    {/* Selected Modules List */}
                    <div className="space-y-3">
                        <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Composition</h2>
                        {selectedModules.length === 0 && (
                            <div className="text-center py-10 border-2 border-dashed border-zinc-800 rounded-xl text-zinc-600">
                                Select modules from the library to start
                            </div>
                        )}
                        {selectedModules.map((module, idx) => (
                            <div key={`${module.id}-${idx}`} className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 flex gap-3 items-start group">
                                <div className="flex flex-col gap-1 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => moveModule(idx, -1)} disabled={idx === 0} className="hover:text-white text-zinc-600"><ArrowUp size={14} /></button>
                                    <button onClick={() => moveModule(idx, 1)} disabled={idx === selectedModules.length - 1} className="hover:text-white text-zinc-600"><ArrowDown size={14} /></button>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between">
                                        <span className="font-medium text-indigo-300">{module.name}</span>
                                        <button onClick={() => removeFromCanvas(idx)} className="text-zinc-600 hover:text-red-400"><X size={14} /></button>
                                    </div>
                                    {/* Inline Parameters for this module */}
                                    {module.parameters.length > 0 && (
                                        <div className="mt-3 grid grid-cols-2 gap-3 bg-black/20 p-2 rounded">
                                            {module.parameters.map(p => (
                                                <div key={p.key} className="flex flex-col gap-1">
                                                    <label className="text-[10px] text-zinc-500 uppercase">{p.label}</label>
                                                    <input
                                                        value={paramValues[p.key] || ''}
                                                        onChange={(e) => setParamValues({ ...paramValues, [p.key]: e.target.value })}
                                                        className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs focus:border-indigo-500 outline-none"
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </div>

            {/* RIGHT: Preview */}
            <div className="w-96 flex flex-col bg-zinc-950">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                    <h2 className="font-semibold text-zinc-200">Preview</h2>
                    <button
                        onClick={() => navigator.clipboard.writeText(polishedText || generatedPrompt)}
                        className="p-2 hover:bg-white/5 rounded-lg text-zinc-400 hover:text-white transition-colors"
                        title="Copy to clipboard"
                    >
                        <Copy size={16} />
                    </button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto font-mono text-sm text-zinc-300 whitespace-pre-wrap">
                    {polishedText || generatedPrompt || <span className="text-zinc-600 italic">Preview will appear here...</span>}
                </div>

                {/* Polishing Controls */}
                <div className="p-4 border-t border-zinc-800 bg-zinc-900/30 space-y-3">
                    <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                        <button
                            onClick={() => setPolishMode('instruction')}
                            className={clsx("flex-1 py-1.5 text-xs rounded-md transition-colors", polishMode === 'instruction' ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white")}
                        >
                            Instruction
                        </button>
                        <button
                            onClick={() => setPolishMode('role')}
                            className={clsx("flex-1 py-1.5 text-xs rounded-md transition-colors", polishMode === 'role' ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-white")}
                        >
                            Role / Persona
                        </button>
                    </div>
                    <button
                        onClick={handlePolish}
                        disabled={isPolishing || !generatedPrompt}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white py-2.5 rounded-lg font-medium transition-all disabled:opacity-50"
                    >
                        {isPolishing ? <Loader2 className="animate-spin" size={16} /> : <Wand2 size={16} />}
                        {isPolishing ? "Polishing..." : "AI Polish"}
                    </button>
                </div>
            </div>

        </div>
    );
};
