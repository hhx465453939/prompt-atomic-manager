import { useState } from 'react';
import { Settings as SettingsIcon, Layers, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { Settings } from './Settings';

// Placeholder components
import { AnalysisWorkbench } from './Analysis/AnalysisWorkbench';
import { PromptBuilder } from './Builder/PromptBuilder';

type View = 'builder' | 'analysis' | 'settings';

export const Layout = () => {
    const [view, setView] = useState<View>('builder');

    const NavItem = ({ id, icon: Icon, label }: { id: View, icon: any, label: string }) => (
        <button
            onClick={() => setView(id)}
            className={clsx(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors w-full",
                view === id
                    ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200"
            )}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
        </button>
    );

    return (
        <div className="flex h-screen bg-zinc-950 text-zinc-50 overflow-hidden">
            {/* Sidebar */}
            <div className="w-64 border-r border-zinc-800 p-4 flex flex-col gap-2">
                <div className="px-4 py-4 mb-4">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                        Prompt Manager
                    </h1>
                    <p className="text-xs text-zinc-500 mt-1">Atomic Design System</p>
                </div>

                <nav className="space-y-1 flex-1">
                    <NavItem id="builder" icon={Layers} label="Builder" />
                    <NavItem id="analysis" icon={Zap} label="Analysis" />
                </nav>

                <div className="pt-4 border-t border-zinc-800">
                    <NavItem id="settings" icon={SettingsIcon} label="Settings" />
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-black/20">
                {view === 'settings' && <Settings />}
                {view === 'analysis' && <AnalysisWorkbench />}
                {view === 'builder' && <PromptBuilder />}
            </main>
        </div>
    );
};
