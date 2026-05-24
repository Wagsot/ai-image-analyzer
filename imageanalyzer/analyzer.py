import os
import httpx
import base64


class ImageAnalyzer:
    def __init__(self):
        self.base_url = "https://api.xiaomimimo.com/v1"
        self.api_key = os.getenv("MIMO_API_KEY", "demo-key")
        self.model = "mimo-v2.5-pro"
        self.client = httpx.AsyncClient(timeout=120.0)

    async def describe(self, image_b64: str, mime: str = "image/jpeg") -> str:
        system = "You are an image analysis expert. Describe the image in detail — scene, objects, colors, mood, composition. Be specific and vivid. 3-5 sentences."
        return await self._vision_query(system, image_b64, mime, "Describe this image in detail.")

    async def detect_objects(self, image_b64: str, mime: str = "image/jpeg") -> str:
        system = "You are an object detection system. List ALL visible objects in the image. Format: one object per line as 'object_name: confidence%'. Be thorough — include background objects."
        return await self._vision_query(system, image_b64, mime, "List all objects visible in this image.")

    async def extract_text(self, image_b64: str, mime: str = "image/jpeg") -> str:
        system = "You are an OCR system. Extract ALL text visible in the image. Preserve formatting, line breaks, and structure. If no text is found, say 'No text detected'."
        return await self._vision_query(system, image_b64, mime, "Extract all text from this image.")

    async def analyze_colors(self, image_b64: str, mime: str = "image/jpeg") -> str:
        system = "You are a color analysis expert. Identify the 5 most dominant colors in the image. For each, provide: color name, hex code, and approximate percentage of the image. Format as JSON array."
        return await self._vision_query(system, image_b64, mime, "Identify the dominant colors in this image.")

    async def _vision_query(self, system: str, image_b64: str, mime: str, user_prompt: str) -> str:
        try:
            resp = await self.client.post(
                f"{self.base_url}/chat/completions",
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": system},
                        {"role": "user", "content": [
                            {"type": "text", "text": user_prompt},
                            {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{image_b64}"}},
                        ]},
                    ],
                    "temperature": 0.3,
                    "max_tokens": 2048,
                },
                headers={"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"},
            )
            resp.raise_for_status()
            return resp.json()["choices"][0]["message"]["content"]
        except Exception as e:
            return f"[Analysis error: {str(e)}]"

    async def close(self):
        await self.client.aclose()
