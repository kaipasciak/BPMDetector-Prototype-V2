# App Development Workflow with Claude Code

Adapted from Clief Notes Implementation Playbooks Module 3.1 (Build and Deploy a Website), modified for building apps.

---

## What This Covers

Full walkthrough of building a real app using Claude Code and deploying it. Starting from a reference app or concept, ending with a working deployed application. Total prompts used: under 15.

---

## The Process at a Glance

1. Analyze the reference app (or concept) in Claude chat
2. Generate a markdown briefing document for Claude Code
3. Set up a workspace folder on your desktop
4. Write the first prompt with structure, scope, and alignment questions
5. Answer Claude's questions and request a PRD
6. Let Claude Code build the first version
7. Review and give feedback (UI, functionality, flow)
8. Test core features locally
9. Push to GitHub and deploy
10. Fix any build, environment, or deployment issues
11. Confirm the live app works

---

## Step-by-Step Details

### Step 1: Analyze the reference app in Claude chat

Start in Claude chat (the browser), not Claude Code. If you have a reference app, describe it to Claude or share screenshots. Have Claude explore the concept: screens, user flows, data models, key features. If you are building from an idea rather than a reference, describe the app's purpose, who it is for, and what it should do.

This is context gathering. Claude chat is for thinking and analysis. Claude Code is for building.

### Step 2: Generate a markdown briefing document

Ask Claude chat to produce a markdown file describing the app. This should cover:

- App purpose and target user
- Core screens/views and navigation flow
- Key features and functionality
- Data model (what gets stored, where)
- Third-party services or APIs needed
- Platform target (web app, mobile via React Native/Flutter, desktop via Electron, etc.)

Download this file. Drop it in your workspace folder. This transfers context from one Claude session to another. Without it, you would have to re-explain everything to Claude Code from scratch.

### Step 3: Set up a workspace folder

Create a folder on your desktop for the project. Place the briefing document inside it. This folder becomes your project root. Claude Code will work inside it.

### Step 4: Write the first prompt

Your first prompt to Claude Code should do four things in one message:

1. **Reference the briefing document** -- point Claude Code to the markdown file in the folder
2. **Request a folder structure with CLAUDE.md** -- this gives the project memory and organization
3. **State the deployment target** -- specify your platform and deployment method (e.g., Vercel, Netlify, Expo, TestFlight, Firebase Hosting, Docker, etc.)
4. **Set scope boundaries** -- define what is in v1 and what is not (e.g., "no payment processing yet," "no push notifications in v1," "authentication via email only")
5. **End with "ask me three questions"** -- let Claude surface gaps before building

Watch how much Claude processes before it asks anything. That processing is free. Rebuilding later is not.

### Step 5: Answer Claude's questions and request a PRD

Claude will ask alignment questions. These surface gaps you did not think to address: authentication flow, data persistence, API keys, error handling, offline behavior, state management approach. Each answer here prevents a round of rework later.

After answering, ask Claude to generate a **Product Requirements Document**. For an app, this should include:

- Tech stack and framework choices
- Design tokens (colors, typography, spacing)
- Screen-by-screen layout and component breakdown
- Data model and state management plan
- API endpoints or service integrations
- Delivery checklist with acceptance criteria

The PRD is the blueprint. Review it. Edit it. This is your last free checkpoint before code gets written.

### Step 6: Let Claude Code build the first version

Let Claude build. This is where the code gets written. For apps, expect Claude to scaffold:

- Project boilerplate and configuration
- Navigation/routing structure
- Core screens and components
- Data layer (local storage, database connection, API integration)
- Basic styling and layout

### Step 7: Review and give feedback

The first version will need work. This is normal. For apps, pay attention to:

- **Navigation flow** -- does moving between screens feel right?
- **UI/UX** -- layout, spacing, colors, component sizing
- **Functionality** -- do the core features actually work?
- **Responsiveness** -- does it look right at different sizes/orientations?

Take screenshots of what you do not like. Describe what you want instead. Send it back. The second iteration is where the app starts coming together.

### Step 8: Test core features locally

Before deploying, run the app locally and test:

- All user flows end to end (sign up, create, edit, delete, etc.)
- Edge cases (empty states, long text, no network)
- Any form validation or error handling
- Data persistence (does data survive a refresh/restart?)

Paste any errors directly into Claude Code. It will fix them.

### Step 9: Push to GitHub and deploy

Claude Code can handle the GitHub setup: create the repo, set up .gitignore, and push. For deployment, tell Claude your target platform:

- **Web apps**: Vercel, Netlify, Railway, Render, Firebase Hosting
- **Mobile apps**: Expo (for React Native), TestFlight (iOS), Google Play Console (Android)
- **Desktop apps**: Package with Electron, Tauri, etc.

For web apps, deployment is often one command after initial setup. For mobile apps, you may need to handle app store configuration and signing outside of Claude Code.

### Step 10: Fix any build, environment, or deployment issues

Common app deployment issues that differ from websites:

- **Environment variables** -- API keys, database URLs, and secrets need to be configured in your deployment platform, not just locally
- **Build configuration** -- framework-specific build settings (e.g., Next.js output mode, Vite base path)
- **CORS issues** -- API calls that worked locally may be blocked in production
- **Database connections** -- local SQLite vs. production PostgreSQL or cloud database
- **Missing dependencies** -- packages that need to be in `dependencies` not `devDependencies`

Tell Claude about the problem or paste the error/screenshot. It will recognize the issue and fix it.

### Step 11: Confirm the live app works

Open the deployed URL or install the built app. Walk through every core flow. Check that data persists, APIs connect, and the UI renders correctly in the production environment.

---

## What You Will Need

- A Claude account (Pro or above for Claude Code access)
- Claude Code installed (terminal or VS Code)
- A GitHub account (free at github.com)
- An app to build (your own idea, a client project, or a reference app for practice)
- A folder on your desktop for the workspace
- A deployment platform account (Vercel, Netlify, Firebase, Expo, etc. -- most have free tiers)

---

## Common Questions

### Do I need to know how to code?

No. Claude Code writes the code. You need to know what you want and how to describe it clearly. If errors come up, paste them into Claude and it will fix them. Familiarity with your chosen framework helps you understand what Claude is doing, but it is not required to follow this process.

### How much does this cost in tokens?

Apps are typically more complex than static websites, so expect slightly more prompts (10-15 for a basic app). The biggest factor in keeping costs low is planning well up front. A thorough briefing document and PRD prevent expensive rework later.

### Can I use this for a client project?

Yes. The process is the same. Steps 1 and 2 (analysis and briefing document) should happen during or after your discovery call with the client. The better your briefing document, the less revision you need later.

### What if I just want a simple prototype?

For a quick proof of concept, you can build it as an artifact in Claude chat and download the files. The full Claude Code process is for apps you plan to maintain, update, and expand over time.

### Can I change things after deployment?

Yes. That is the entire point of the folder structure and GitHub setup. Open your folder, open Claude Code, describe the change, push it. For web apps, the live app updates automatically. For mobile apps, you will need to rebuild and redeploy.

### What about databases and backend services?

For v1, keep it simple. Use a managed service (Firebase, Supabase, PlanetScale) rather than self-hosting a database. Tell Claude which service you want to use in your first prompt so it builds with the right SDK from the start. Adding a backend later means rewriting data layer code.

---

## Key Principles (Same as Websites, Applies Even More to Apps)

- **Planning saves money.** Every detail you skip in the briefing or PRD becomes a token cost later. With apps, the cost of rework is higher because changes cascade across more files.
- **Claude chat is for thinking. Claude Code is for building.** Do not skip the analysis phase.
- **The first build will need work.** This is normal. Give specific, visual feedback.
- **Project memory handles continuity.** The folder structure and CLAUDE.md let Claude Code pick up context across sessions. You do not need to re-explain the project every time.
- **Scope v1 aggressively.** Ship the smallest useful version first. You can always add features in follow-up sessions.

---

## Action Steps

1. Pick an app to build (your own idea or a reference app to recreate)
2. Follow the steps above in order -- do not skip the briefing document or PRD
3. Count your prompts. If you used more than 15 to get to a deployed app, review where you could have combined or front-loaded information
4. Share your deployed app in the community with a short note about what you built and what you would change next
5. If you hit a deployment error, post a screenshot in the community before spending tokens trying to fix it. Someone else probably hit the same one
