import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { PromptModule, PromptVersion, LocalPromptFile } from '../types';
import { v4 as uuidv4 } from 'uuid';

interface PromptStore {
    // Library
    modules: PromptModule[];
    versions: PromptVersion[];
    localFiles: LocalPromptFile[]; // 原始本地文件列表，用于在 Analysis Workbench 中选择

    // Working Area
    activeVersionId: string | null;

    // Actions
    addModule: (module: PromptModule) => void;
    updateModule: (id: string, updates: Partial<PromptModule>) => void;
    createVersion: (name: string, modules: PromptModule[]) => void;
    deleteVersion: (id: string) => void;
    importLocalFiles: (files: LocalPromptFile[]) => void;
}

export const usePromptStore = create<PromptStore>()(
    persist(
        (set) => ({
            modules: [],
            versions: [],
            localFiles: [], // 初始化本地文件列表
            activeVersionId: null,

            addModule: (module) => set((state) => ({ modules: [...state.modules, module] })),

            updateModule: (id, updates) => set((state) => ({
                modules: state.modules.map(m => m.id === id ? { ...m, ...updates } : m)
            })),

            createVersion: (name, modules) => {
                const newVersion: PromptVersion = {
                    id: uuidv4(),
                    versionNumber: Date.now(),
                    createdAt: Date.now(),
                    modules,
                    name
                };
                set((state) => ({ versions: [...state.versions, newVersion], activeVersionId: newVersion.id }));
            },

            deleteVersion: (id) => set((state) => ({
                versions: state.versions.filter(v => v.id !== id),
                activeVersionId: state.activeVersionId === id ? null : state.activeVersionId
            })),

            importLocalFiles: (files) => {
                // 保存原始文件列表到 localFiles
                set({ localFiles: files });
                
                // 可选：如果需要自动转换为模块，可以保留以下逻辑
                // 但根据主人的需求，应该由 Analysis Workbench 手动拆分
                // 所以这里不自动转换为模块
            }
        }),
        {
            name: 'prompt-manager-store',
        }
    )
);
