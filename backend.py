from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import groq
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

groq_client = groq.Groq(api_key=os.getenv("GROQ_API_KEY"))
supabase: Client = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)

class BuildRequest(BaseModel):
    prompt: str

@app.post("/api/build")
async def build(req: BuildRequest):
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "Sen expert bir web gelistiricisisin. Tam calisir HTML kodu yaz. Direkt <!DOCTYPE html> ile basla."},
            {"role": "user", "content": f"Guzel tasarimli web uygulamasi yaz: {req.prompt}"}
        ],
        max_tokens=4000,
    )
    
    code = response.choices[0].message.content or ""
    code = code.replace("```html", "").replace("```", "").strip()
    
    # Veritabanına kaydet
    supabase.table("projects").insert({
        "prompt": req.prompt,
        "code": code
    }).execute()
    
    return {"output": code}

@app.get("/api/projects")
async def get_projects():
    data = supabase.table("projects").select("*").order("id", desc=True).execute()
    return {"projects": data.data}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)