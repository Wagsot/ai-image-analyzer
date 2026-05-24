# AI Image Analyzer

AI-powered image analysis platform with object detection, scene description, OCR text extraction, and visual intelligence — powered by Xiaomi MiMo.

## Features

- **Drag & Drop Upload** — Intuitive image upload with preview
- **Scene Description** — AI-generated natural language descriptions
- **Object Detection** — Identify and label objects in images
- **OCR Text Extraction** — Extract text from screenshots, documents, signs
- **Color Analysis** — Dominant color palette extraction
- **Image Gallery** — History of analyzed images with metadata
- **Multi-Model Pipeline** — MiMo for analysis, specialized models for OCR

## Architecture

```
┌──────────────────────────────────────────────┐
│            Upload Area                       │
│    📁 Drag & drop or click to upload         │
├──────────────────────────────────────────────┤
│  ┌─────────────┐  ┌────────────────────────┐ │
│  │             │  │  🔍 Scene Description  │ │
│  │   Image     │  │  "A sunset over..."    │ │
│  │   Preview   │  │                        │ │
│  │             │  │  📦 Objects Detected   │ │
│  │             │  │  • person (98%)        │ │
│  │             │  │  • dog (95%)           │ │
│  └─────────────┘  │                        │ │
│                    │  📝 Text Extracted     │ │
│                    │  "Welcome to..."       │ │
│                    │                        │ │
│                    │  🎨 Color Palette      │ │
│                    │  ■ ■ ■ ■ ■            │ │
│                    └────────────────────────┘ │
├──────────────────────────────────────────────┤
│              Analysis Gallery                 │
│  [img1] [img2] [img3] [img4] [img5]          │
└──────────────────────────────────────────────┘
```

## Quick Start

```bash
pip install -r requirements.txt
python -m imageanalyzer          # Start API on :8000
cd demo && npm run dev           # Start UI on :3000
```

## Tech Stack

- **Backend**: Python 3.11, FastAPI, Pillow, httpx
- **Frontend**: Next.js 14, drag-and-drop, canvas
- **AI**: MiMo V2.5 Pro for scene analysis and object detection
- **Storage**: SQLite for analysis history

## License

MIT
