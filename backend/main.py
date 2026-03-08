"""
WaforaAI Backend - Compatible with your frontend
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, validator
from typing import List, Literal, Optional, Union
import requests
import json
import re
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="WaforaAI Backend")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Config
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "phi"
MAX_HISTORY = 10
NUM_PREDICT = 500  # Increased for longer responses
TEMPERATURE = 0.7

# =========================
# MODELS - Flexible to accept "ai" or "assistant"
# =========================

class Message(BaseModel):
    """
    Accepts both "ai" and "assistant" for role to maintain 
    backward compatibility with existing frontend code.
    """
    role: str  # Changed from Literal to str for flexibility
    content: str
    
    @validator('role')
    def normalize_role(cls, v):
        """Convert 'ai' to 'assistant' for consistency."""
        if v == "ai":
            return "assistant"
        return v

class ChatRequest(BaseModel):
    """
    Request from frontend.
    Frontend sends: {history: [{role: "user"|"ai", content: "..."}]}
    """
    history: List[Message]
    
    # Optional: allow frontend to suggest context window
    max_context: Optional[int] = Field(default=10, ge=1, le=20)

# =========================
# PROMPT ENGINEERING
# =========================

SYSTEM_PROMPT = """You are WaforaAI, a senior expert programmer and educational assistant developed and created by WAFO a student in Master 1 Artificial Intelligence at the university of Dschang in Cameroon.
Always respond in clear, correct English.
When providing code, wrap it in markdown code blocks with the language specified.
Be concise but thorough."""

def format_conversation(history: List[Message]) -> str:
    """
    Convert history to Phi prompt format.
    Phi uses simple User/AI delimiters, not ChatML.
    """
    prompt_parts = [SYSTEM_PROMPT, ""]
    
    for msg in history:
        # role is already normalized to "user" or "assistant" by validator
        role_label = "User" if msg.role == "user" else "AI"
        prompt_parts.append(f"{role_label}: {msg.content}")
    
    prompt_parts.append("AI:")
    return "\n".join(prompt_parts)

# =========================
# STREAMING
# =========================

def generate_stream(prompt: str):
    """
    Stream tokens from Ollama Phi model.
    Yields plain text chunks (not JSON).
    """
    payload = {
        "model": MODEL_NAME,
        "prompt": prompt,
        "stream": True,
        "options": {
            "num_predict": NUM_PREDICT,
            "temperature": TEMPERATURE,
            "stop": ["User:", "AI:"]  # Prevent model from hallucinating next turn
        }
    }
    
    try:
        with requests.post(
            OLLAMA_URL, 
            json=payload, 
            stream=True, 
            timeout=60
        ) as response:
            
            if response.status_code != 200:
                error_msg = f"Ollama error {response.status_code}"
                logger.error(error_msg)
                yield f"❌ {error_msg}"
                return
            
            # Stream NDJSON lines
            for line in response.iter_lines():
                if not line:
                    continue
                
                try:
                    data = json.loads(line.decode("utf-8"))
                    token = data.get("response", "")
                    
                    if data.get("done", False):
                        break
                    
                    if token:
                        yield token
                        
                except json.JSONDecodeError:
                    continue
                except UnicodeDecodeError:
                    continue
                    
    except requests.ConnectionError:
        logger.error("Cannot connect to Ollama")
        yield "❌ Cannot connect to WaforaAI (is Ollama running?)"
    except requests.Timeout:
        yield "❌ Request timeout"
    except Exception as e:
        logger.error(f"Stream error: {e}")
        yield f"❌ Error: {str(e)}"

# =========================
# ENDPOINTS
# =========================

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    """
    Main chat endpoint.
    Accepts conversation history and streams AI response.
    """
    try:
        # Limit context window
        context_size = min(request.max_context, MAX_HISTORY)
        recent_history = request.history[-context_size:]
        
        prompt = format_conversation(recent_history)
        logger.info(f"Processing {len(recent_history)} messages")
        
        return StreamingResponse(
            generate_stream(prompt),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
            }
        )
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
def root():
    return {
        "service": "WaforaAI",
        "status": "running",
        "model": MODEL_NAME
    }