# Prompt Atomic Manager: Atomic Design for GenAI

## Project Philosophy
**"Atomic Prompt Management"**

While initially designed for Quantitative Trading (splitting functions, varieties, research scopes), this system generalizes to **any** domain with structured complexity (Legal, Academic, Storytelling). It treats prompts as "LEGO blocks" (Modules) that can be mixed, matched, and polished for different contexts (Cmd vs Role).

### Core Concepts
1.  **Analysis**: Break down monolithic prompts into functional atoms (Modules).
2.  **Assembly**: Recombine modules based on tags and dynamic parameters (Time, Market, etc.).
3.  **Polishing**: Use LLM to refine the assembled prompt for specific targets (One-shot Instruction or Role-based).

## Installation & Usage

### 1. Prerequisites
- Node.js (v18+)
- npm or pnpm

### 2. Setup
```bash
# Enter project directory
cd prompt-manager

# Install dependencies
npm install

# Initialize Tailwind styles
npx tailwindcss init -p
```

### 3. Local Development
```bash
# Start local dev server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Adding Prompts
- Navigate to `src/prompts` in the project directory.
- Drop your Markdown files (`.md`) here.
- The app uses `import.meta.glob` to auto-load these files as modules.
- *Recommended Structure*: Use folders to categorize (e.g. `src/prompts/Crypto`, `src/prompts/Writing`).

## Deployment

Since this is a cohesive static web application (SPA), it can be deployed to any static host.

### Build for Production
```bash
npm run build
```
This generates a `dist` folder containing the optimized assets.

### Deploy Options
- **Vercel / Netlify**: Connect your Git repo and set output dir to `dist`.
- **Docker / Nginx**: Serve the `dist` folder as static files.
- **Local Preview**: Run `npm run preview` to test the build locally.

## Tech Stack
- React + Vite + TypeScript
- Tailwind CSS (Styling)
- Zustand (State Management)
- Framer Motion (Animations)
