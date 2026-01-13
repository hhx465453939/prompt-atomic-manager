import { useEffect } from 'react';
import { usePromptStore } from '../store/usePromptStore';
import type { LocalPromptFile } from '../types';

export const useFileLoader = () => {
    const importLocalFiles = usePromptStore((state) => state.importLocalFiles);

    useEffect(() => {
        const loadFiles = async () => {
            // Using query: '?raw' to get the file content as string
            const modules = import.meta.glob('/src/prompts/**/*.md', {
                query: '?raw',
                import: 'default'
            });

            const files: LocalPromptFile[] = [];

            for (const path in modules) {
                try {
                    const content = await modules[path]() as string;
                    const filename = path.split('/').pop() || 'unknown';
                    files.push({
                        path,
                        filename,
                        content
                    });
                } catch (e) {
                    console.error(`Failed to load prompt file: ${path}`, e);
                }
            }

            if (files.length > 0) {
                importLocalFiles(files);
            }
        };

        loadFiles();
    }, [importLocalFiles]);
};
