export type Tag = string;

export interface Parameter {
  key: string;
  label: string; // e.g. "Market", "Time"
  defaultValue: string;
  currentValue?: string;
  type?: 'text' | 'select' | 'number';
  options?: string[]; // For select type
}

export interface PromptModule {
  id: string;
  name: string;
  content: string; // Template string with {{key}} placeholders
  tags: Tag[];
  parameters: Parameter[];
  description?: string;
  author?: string; // "System" or User
  version: number;
}

export interface PromptVersion {
  id: string;
  versionNumber: number;
  createdAt: number;
  modules: PromptModule[]; // The composition of this version
  originalPrompt?: string; 
  name: string;
}

export interface Settings {
  llmProvider: 'openai' | 'custom';
  baseUrl: string;
  apiKey: string;
  model: string;
  theme: 'light' | 'dark';
}

export interface LocalPromptFile {
  filename: string;
  content: string;
  path: string;
}
