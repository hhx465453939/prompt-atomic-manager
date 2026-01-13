import { useState, useMemo } from 'react';
import { usePromptStore } from '../../store/usePromptStore';
import { ChevronDown, Search, FileText } from 'lucide-react';
import type { LocalPromptFile } from '../../types';

interface PromptSelectorProps {
    onSelect: (prompt: LocalPromptFile) => void;
    selectedFilename?: string;
    placeholder?: string;
}

export const PromptSelector: React.FC<PromptSelectorProps> = ({
    onSelect,
    selectedFilename,
    placeholder = '选择或搜索本地提示词...'
}) => {
    const localFiles = usePromptStore((state) => state.localFiles);
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredFiles = useMemo(() => {
        if (!searchQuery) return localFiles;
        const query = searchQuery.toLowerCase();
        return localFiles.filter(
            (file) =>
                file.filename.toLowerCase().includes(query) ||
                file.content.toLowerCase().includes(query)
        );
    }, [localFiles, searchQuery]);

    const selectedFile = localFiles.find((f) => f.filename === selectedFilename);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg hover:border-zinc-700 transition-colors text-left"
            >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                    <span className="text-zinc-300 truncate">
                        {selectedFile?.filename || placeholder}
                    </span>
                </div>
                <ChevronDown
                    className={`w-5 h-5 text-zinc-500 transition-transform flex-shrink-0 ml-2 ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl max-h-96 overflow-hidden flex flex-col">
                    <div className="p-3 border-b border-zinc-800">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="搜索提示词..."
                                className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    <div className="overflow-y-auto flex-1">
                        {filteredFiles.length === 0 ? (
                            <div className="p-8 text-center text-zinc-600">
                                {localFiles.length === 0
                                    ? '未找到本地提示词文件，请将 .md 文件放入 src/prompts/ 目录'
                                    : '未找到匹配的提示词'
                                }
                            </div>
                        ) : (
                            filteredFiles.map((file) => (
                                <button
                                    key={file.path}
                                    onClick={() => {
                                        onSelect(file);
                                        setIsOpen(false);
                                        setSearchQuery('');
                                    }}
                                    className={`w-full px-4 py-3 text-left hover:bg-zinc-800 transition-colors border-b border-zinc-800/50 last:border-b-0 ${
                                        file.filename === selectedFilename
                                            ? 'bg-zinc-800 border-l-2 border-l-indigo-500'
                                            : ''
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <FileText className="w-4 h-4 text-zinc-500 mt-0.5 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <div className="text-sm font-medium text-zinc-300 truncate">
                                                {file.filename}
                                            </div>
                                            <div className="text-xs text-zinc-600 truncate mt-1">
                                                {file.content.slice(0, 80)}...
                                            </div>
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>

                    {localFiles.length > 0 && (
                        <div className="px-4 py-2 bg-zinc-950 border-t border-zinc-800 text-xs text-zinc-600">
                            共 {filteredFiles.length} / {localFiles.length} 个提示词文件
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
