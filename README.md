# Cockroach Agent

AI-powered business assistant for restaurant operators.

## Current Status

This repo currently contains the first frontend UI pass:

- React + Vite app scaffold
- Restaurant business assistant workspace
- Chat interface
- Document upload panel
- Knowledge source cards
- Workspace metrics and daily agenda

## Run The Frontend

When a Node package manager is available:

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Run The Backend

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
uvicorn backend.app.main:app --reload --port 8000
```

Health check:

```bash
curl http://localhost:8000/health
```

## Next Milestones

1. Connect document upload UI to FastAPI.
2. Add Supabase pgvector ingestion.
3. Add embeddings and retrieval.
4. Wrap retrieval and response generation in LangGraph.
5. Add auth, workspaces, and chat history.
