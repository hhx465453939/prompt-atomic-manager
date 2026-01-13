import { useState } from 'react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { usePromptStore } from '../../store/usePromptStore';
import { analyzePrompt } from '../../services/llm';
import type { PromptModule, LocalPromptFile } from '../../types';
import { v4 as uuidv4 } from 'uuid';
import { Loader2, ArrowRight, Save, Trash2 } from 'lucide-react';
import { PromptSelector } from '../Shared/PromptSelector';

export const AnalysisWorkbench = () => {
    // ✅ 第一步：调用所有 Hooks
    const settings = useSettingsStore();
    const addModule = usePromptStore(state => state.addModule);

    // ✅ 第二步：定义所有状态
    const [inputVal, setInputVal] = useState('');
    const [selectedFilename, setSelectedFilename] = useState<string>();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analyzedModules, setAnalyzedModules] = useState<PromptModule[]>([]);

    // ✅ 第三步：定义所有函数
    const handleSelectPrompt = (file: LocalPromptFile) => {
        setInputVal(file.content);
        setSelectedFilename(file.filename);
    };

    const handleClear = () => {
        setInputVal('');
        setSelectedFilename(undefined);
        setAnalyzedModules([]);
    };

    const handleAnalyze = async () => {
        if (!settings.apiKey) {
            alert('Please configure your API Key in Settings first.');
            return;
        }

        setIsAnalyzing(true);
        try {
            const result = await analyzePrompt(inputVal, settings);

            const newModules: PromptModule[] = result.modules.map(m => ({
                id: uuidv4(),
                name: m.name,
                content: m.content,
                tags: m.tags,
                parameters: m.parameters.map(p => ({ ...p, currentValue: p.defaultValue })),
                description: m.description,
                version: 1,
                author: 'User'
            }));

            setAnalyzedModules(newModules);
        } catch (e) {
            alert('Analysis failed. Check console/settings.');
        } finally {
            setIsAnalyzing(false);
        }
    };

    const saveAll = () => {
        analyzedModules.forEach(m => addModule(m));
        setInputVal('');
        setSelectedFilename(undefined);
        setAnalyzedModules([]);
        alert('Modules saved to Library! You can now use them in the Builder.');
    };

    // ✅ 第四步：返回 JSX
    return (
        <div className="flex h-full gap-4 p-4">
            {/* Input Side */}
            <div className="flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                        Raw Prompt Input
                    </h2>
                    {(inputVal || selectedFilename) && (
                        <button
                            onClick={handleClear}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm text-zinc-500 hover:text-red-400 transition-colors"
                            title="清空内容"
                        >
                            <Trash2 size={16} /> 清空
                        </button>
                    )}
                </div>

                {/* 导入本地提示词选择器 */}
                <div className="space-y-2">
                    <label className="text-sm text-zinc-500 flex items-center gap-2">
                        <span className="font-medium">📁 导入本地提示词</span>
                        <span className="text-xs">(可选)</span>
                    </label>
                    <PromptSelector
                        onSelect={handleSelectPrompt}
                        selectedFilename={selectedFilename}
                        placeholder="选择 src/prompts/ 目录中的提示词文件..."
                    />
                </div>

                <div className="flex-1 flex flex-col gap-2">
                    <label className="text-sm text-zinc-500">
                        📝 提示词内容 {selectedFilename && <span className="text-indigo-400">(已选: {selectedFilename})</span>}
                    </label>
                    <textarea
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        placeholder="粘贴复杂提示词，或从上方导入本地文件..."
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl p-4 resize-none focus:ring-2 focus:ring-indigo-500/50 outline-none font-mono text-sm leading-relaxed"
                    />
                </div>

                <button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || !inputVal}
                    className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isAnalyzing ? <Loader2 className="animate-spin" /> : <ArrowRight />}
                    {isAnalyzing ? 'Analyzing Structure...' : '🤖 AI 拆分分析'}
                </button>
            </div>

            {/* Result Side */}
            <div className="flex-1 bg-zinc-900/30 rounded-xl border border-dashed border-zinc-800 p-4 overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-zinc-300">Extracted Modules</h2>
                    {analyzedModules.length > 0 && (
                        <button
                            onClick={saveAll}
                            className="flex items-center gap-2 px-3 py-1.5 bg-green-600/20 text-green-400 rounded-lg text-sm hover:bg-green-600/30"
                        >
                            <Save size={16} /> Save All
                        </button>
                    )}
                </div>

                {analyzedModules.length === 0 && (
                    <div className="h-full flex items-center justify-center text-zinc-500">
                        Waiting for analysis...
                    </div>
                )}

                <div className="space-y-4">
                    {analyzedModules.map((module) => (
                        <div key={module.id} className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 group hover:border-indigo-500/50 transition-colors">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-indigo-300">{module.name}</h3>
                                <div className="flex gap-1 flex-wrap justify-end">
                                    {module.tags.map(tag => (
                                        <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-800">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <p className="text-xs text-zinc-500 mb-3">{module.description}</p>

                            <div className="bg-black/30 rounded p-2 text-xs font-mono text-zinc-400 mb-3 whitespace-pre-wrap">
                                {module.content}
                            </div>

                            {module.parameters.length > 0 && (
                                <div className="flex gap-2 items-center text-xs text-yellow-500/80">
                                    <span className="font-semibold">Params:</span>
                                    {module.parameters.map(p => p.key).join(', ')}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};