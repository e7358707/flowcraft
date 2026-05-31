"""
ai_providers.py - proveedores IA configurables desde el vault.

Usa HTTP directo para evitar SDKs por proveedor. Los proveedores compatibles con
OpenAI comparten el mismo formato; Claude y Gemini tienen formato propio.
"""

from __future__ import annotations

import json
from typing import Any

import httpx


AI_PROVIDERS: dict[str, dict[str, Any]] = {
    "ai_openai": {
        "name": "OpenAI / ChatGPT",
        "mode": "openai_chat",
        "base_url": "https://api.openai.com/v1",
        "default_model": "gpt-4o-mini",
        "supports": ["text", "image"],
        "image_mode": "openai_images",
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-..."},
            {"key": "base_url", "label": "Base URL opcional", "placeholder": "https://api.openai.com/v1", "required": False},
        ],
    },
    "ai_claude": {
        "name": "Claude",
        "mode": "claude",
        "base_url": "https://api.anthropic.com/v1",
        "default_model": "claude-sonnet-4-20250514",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-ant-..."},
        ],
    },
    "ai_gemini": {
        "name": "Gemini",
        "mode": "gemini",
        "base_url": "https://generativelanguage.googleapis.com/v1beta",
        "default_model": "gemini-2.0-flash",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "AIza..."},
        ],
    },
    "ai_grok": {
        "name": "Grok",
        "mode": "openai_chat",
        "base_url": "https://api.x.ai/v1",
        "default_model": "grok-3-mini",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "xai-..."},
        ],
    },
    "ai_deepseek": {
        "name": "DeepSeek",
        "mode": "openai_chat",
        "base_url": "https://api.deepseek.com",
        "default_model": "deepseek-chat",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-..."},
        ],
    },
    "ai_kimi": {
        "name": "Kimi",
        "mode": "openai_chat",
        "base_url": "https://api.moonshot.ai/v1",
        "default_model": "moonshot-v1-8k",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-..."},
        ],
    },
    "ai_openrouter": {
        "name": "OpenRouter",
        "mode": "openai_chat",
        "base_url": "https://openrouter.ai/api/v1",
        "default_model": "openai/gpt-4o-mini",
        "supports": ["text"],
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-or-..."},
        ],
    },
    "ai_custom": {
        "name": "Custom OpenAI Compatible",
        "mode": "openai_chat",
        "base_url": "",
        "default_model": "custom-model",
        "supports": ["text", "image"],
        "image_mode": "openai_images",
        "fields": [
            {"key": "api_key", "label": "API Key", "secret": True, "placeholder": "sk-..."},
            {"key": "base_url", "label": "Base URL", "placeholder": "https://api.example.com/v1"},
        ],
    },
}


AI_PROVIDER_ALIASES = {
    "openai": "ai_openai",
    "chatgpt": "ai_openai",
    "openai_chatgpt": "ai_openai",
    "claude": "ai_claude",
    "anthropic": "ai_claude",
    "gemini": "ai_gemini",
    "google_gemini": "ai_gemini",
    "grok": "ai_grok",
    "xai": "ai_grok",
    "deepseek": "ai_deepseek",
    "kimi": "ai_kimi",
    "moonshot": "ai_kimi",
    "openrouter": "ai_openrouter",
    "custom": "ai_custom",
}


def normalize_ai_provider_id(provider_id: str) -> str:
    raw = str(provider_id or "").strip().lower()
    if raw in AI_PROVIDERS:
        return raw
    if raw in AI_PROVIDER_ALIASES:
        return AI_PROVIDER_ALIASES[raw]
    prefixed = f"ai_{raw}"
    if prefixed in AI_PROVIDERS:
        return prefixed
    return raw


def ai_provider_credential_targets(provider_id: str) -> list[str]:
    raw = str(provider_id or "").strip().lower()
    canonical = normalize_ai_provider_id(raw)
    candidates = [raw, canonical]
    if canonical.startswith("ai_"):
        candidates.append(canonical[3:])
    candidates.extend(
        alias for alias, target in AI_PROVIDER_ALIASES.items()
        if target == canonical
    )
    return [item for item in dict.fromkeys(candidates) if item]


def is_ai_provider_id(provider_id: str) -> bool:
    return normalize_ai_provider_id(provider_id) in AI_PROVIDERS


def get_ai_provider_specs() -> dict[str, dict[str, Any]]:
    return {
        provider_id: {
            "id": provider_id,
            "name": spec["name"],
            "default_model": spec["default_model"],
            "supports": list(spec.get("supports", [])),
            "fields": [dict(field) for field in spec.get("fields", [])],
        }
        for provider_id, spec in AI_PROVIDERS.items()
    }


def validate_ai_credentials(provider_id: str, credentials: dict) -> bool:
    provider_id = normalize_ai_provider_id(provider_id)
    if provider_id not in AI_PROVIDERS:
        return False
    api_key = str(credentials.get("api_key") or "").strip()
    if not api_key:
        return False
    if provider_id == "ai_custom":
        return bool(str(credentials.get("base_url") or "").strip())
    return True


def _api_key(credentials: dict, provider: dict) -> str:
    api_key = str(credentials.get("api_key") or credentials.get("token") or "").strip()
    if not api_key:
        raise ValueError(f"API Key requerida para {provider['name']}. Configurala en Credenciales > IA / Modelos.")
    return api_key


def _base_url(credentials: dict, provider: dict) -> str:
    base_url = str(credentials.get("base_url") or provider.get("base_url") or "").strip().rstrip("/")
    if not base_url:
        raise ValueError(f"Base URL requerida para {provider['name']}.")
    return base_url


def _prompt_for_node(node: dict, inputs: dict) -> str:
    cfg = node.get("config", {})
    if cfg.get("prompt"):
        return str(cfg["prompt"])
    incoming = inputs.get("in")
    if incoming not in (None, ""):
        if isinstance(incoming, str):
            return incoming
        return json.dumps(incoming, ensure_ascii=False)
    subtype = str(node.get("subtype") or "")
    if "Copy" in subtype:
        return "Write concise marketing copy for the provided idea."
    if "Image" in subtype:
        return "Generate a polished visual concept for a workflow automation product."
    if "Analytics" in subtype:
        return "Analyze the available content metrics and provide clear recommendations."
    return "Generate 3 useful content ideas for a workflow automation product."


def _task_for_node(node: dict) -> str:
    cfg = node.get("config", {})
    task = str(cfg.get("task") or "").strip().lower()
    if task in {"text", "image"}:
        return task
    return "image" if "Image" in str(node.get("subtype") or "") else "text"


def _max_tokens(config: dict) -> int:
    raw = config.get("max_tokens", config.get("tokens", 1000))
    try:
        return max(1, min(int(raw), 16000))
    except (TypeError, ValueError):
        return 1000


async def _post_json(url: str, headers: dict, payload: dict) -> dict:
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()


async def _run_openai_text(provider: dict, config: dict, credentials: dict, prompt: str) -> dict:
    api_key = _api_key(credentials, provider)
    base_url = _base_url(credentials, provider)
    model = str(config.get("model") or credentials.get("model") or provider["default_model"])
    data = await _post_json(
        f"{base_url}/chat/completions",
        {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": _max_tokens(config),
            "temperature": float(config.get("temperature", credentials.get("temperature", 0.7))),
        },
    )
    text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
    return {"out": text, "provider": provider["name"], "model": model, "raw": data}


async def _run_claude_text(provider: dict, config: dict, credentials: dict, prompt: str) -> dict:
    api_key = _api_key(credentials, provider)
    model = str(config.get("model") or credentials.get("model") or provider["default_model"])
    data = await _post_json(
        f"{_base_url(credentials, provider)}/messages",
        {
            "x-api-key": api_key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
        },
        {
            "model": model,
            "max_tokens": _max_tokens(config),
            "messages": [{"role": "user", "content": prompt}],
        },
    )
    text = "".join(part.get("text", "") for part in data.get("content", []) if part.get("type") == "text")
    return {"out": text, "provider": provider["name"], "model": model, "raw": data}


async def _run_gemini_text(provider: dict, config: dict, credentials: dict, prompt: str) -> dict:
    api_key = _api_key(credentials, provider)
    model = str(config.get("model") or credentials.get("model") or provider["default_model"])
    url = f"{_base_url(credentials, provider)}/models/{model}:generateContent?key={api_key}"
    data = await _post_json(
        url,
        {"Content-Type": "application/json"},
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"maxOutputTokens": _max_tokens(config)},
        },
    )
    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    text = "".join(part.get("text", "") for part in parts)
    return {"out": text, "provider": provider["name"], "model": model, "raw": data}


async def _run_openai_image(provider: dict, config: dict, credentials: dict, prompt: str) -> dict:
    if provider.get("image_mode") != "openai_images":
        raise ValueError(f"{provider['name']} no soporta Image Gen en esta version.")
    api_key = _api_key(credentials, provider)
    base_url = _base_url(credentials, provider)
    model = str(config.get("model") or credentials.get("image_model") or credentials.get("model") or "gpt-image-1")
    data = await _post_json(
        f"{base_url}/images/generations",
        {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        {
            "model": model,
            "prompt": prompt,
            "size": str(config.get("size") or "1024x1024"),
            "n": max(1, min(int(config.get("count", 1)), 4)),
        },
    )
    first = (data.get("data") or [{}])[0]
    url_val = first.get("url") or ""
    b64_val = first.get("b64_json") or ""
    return {
        "out":   url_val or b64_val or data,  # retrocompatible
        "image": b64_val or url_val,           # clave canónica: b64 (gpt-image-1) o URL (dall-e-3)
        "text":  prompt,                       # texto del input → para tweet/caption downstream
        "provider": provider["name"],
        "model":    model,
        "kind":     "image",
        "raw":      data,
    }


async def run_ai_node(node: dict, inputs: dict, credentials: dict) -> dict:
    config = node.get("config", {})
    provider_id = normalize_ai_provider_id(config.get("provider_id") or config.get("provider") or "ai_claude")
    provider = AI_PROVIDERS.get(provider_id)
    if not provider:
        raise ValueError(f"Proveedor IA no soportado: {provider_id}")

    prompt = _prompt_for_node(node, inputs)
    task = _task_for_node(node)
    if task == "image":
        result = await _run_openai_image(provider, config, credentials, prompt)
        # text = el input original que recibió este nodo, no el prompt renderizado
        result["text"] = str(inputs.get("in", ""))
        return result
    if provider["mode"] == "claude":
        return await _run_claude_text(provider, config, credentials, prompt)
    if provider["mode"] == "gemini":
        return await _run_gemini_text(provider, config, credentials, prompt)
    return await _run_openai_text(provider, config, credentials, prompt)
