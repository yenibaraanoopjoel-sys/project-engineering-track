# AI Chatbot

## What I Built
A minimal AI chatbot with a Node.js Express backend and a vanilla JS frontend. The backend handles AI API calls securely, while the frontend provides a simple chat interface with conversation context.

## API and Model
**API:** OpenRouter  
**Model:** openai/gpt-4o-mini  

## Why Backend Not Frontend
API keys exposed in frontend JavaScript are readable by anyone who opens browser DevTools, allowing malicious users to steal the key and make unauthorized API calls at your expense. A backend proxy keeps the key server-side and never sends it to the browser, preventing key exposure.

## Fallback Provider
If OpenRouter runs out of credits, I would switch to Google Gemini API (free tier). The two things that would change in the code are: the base URL from `https://openrouter.ai/api/v1/chat/completions` to `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`, and the model name from `openai/gpt-4o-mini` to `gemini-1.5-flash`.

## Live Deployment
**Frontend:** https://your-app.netlify.app  
**Backend:** https://your-api.onrender.com