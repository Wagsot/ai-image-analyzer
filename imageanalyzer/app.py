import os
import uuid
import hashlib
import base64
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from .analyzer import ImageAnalyzer
from .store import AnalysisStore


def create_app() -> FastAPI:
    app = FastAPI(title="AI Image Analyzer", version="1.0.0")
    app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
    ai = ImageAnalyzer()
    store = AnalysisStore()
    upload_dir = os.getenv("UPLOAD_DIR", "./uploads")
    max_size = int(os.getenv("MAX_FILE_SIZE", "10485760"))
    os.makedirs(upload_dir, exist_ok=True)

    @app.post("/api/analyze")
    async def analyze(file: UploadFile = File(...)):
        content = await file.read()
        if len(content) > max_size:
            raise HTTPException(400, "File too large (max 10MB)")
        mime = file.content_type or "image/jpeg"
        if not mime.startswith("image/"):
            raise HTTPException(400, "File must be an image")
        file_hash = hashlib.md5(content).hexdigest()
        analysis_id = str(uuid.uuid4())[:8]
        b64 = base64.b64encode(content).decode()
        ext = mime.split("/")[-1]
        path = os.path.join(upload_dir, f"{analysis_id}.{ext}")
        with open(path, "wb") as f:
            f.write(content)
        desc = await ai.describe(b64, mime)
        objs = await ai.detect_objects(b64, mime)
        text = await ai.extract_text(b64, mime)
        colors = await ai.analyze_colors(b64, mime)
        store.save(analysis_id, file.filename, file_hash, len(content), mime, 0, 0, desc, objs, text, colors)
        return {"id": analysis_id, "filename": file.filename, "description": desc, "objects": objs, "text": text, "colors": colors, "size": len(content)}

    @app.get("/api/gallery")
    def gallery():
        return store.get_recent()

    @app.get("/api/stats")
    def stats():
        return store.get_stats()

    return app
