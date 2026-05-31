"""
connectors/base.py — Clase base para todos los conectores de FlowCraft.

Cada conector hereda de BaseConnector e implementa:
  - metadata (id, name, auth_type, actions, triggers)
  - execute(action_id, params, credentials) -> dict
  - validate(credentials) -> bool

Auth types:
  "api_key"  — el usuario pega una clave/token
  "oauth2"   — flujo OAuth 2.0 (redirect + callback)
  "both"     — soporta los dos métodos
"""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


# ── Param types ───────────────────────────────────────────────────────────────

@dataclass
class Param:
    name:        str
    label:       str
    type:        str        # text | textarea | select | file | number | boolean
    required:    bool = True
    default:     Any  = None
    options:     list = field(default_factory=list)   # for select
    placeholder: str  = ""
    hint:        str  = ""


# ── Action / Trigger descriptors ──────────────────────────────────────────────

@dataclass
class Action:
    id:          str
    label:       str
    description: str = ""
    params:      list[Param] = field(default_factory=list)
    output_keys: list[str]   = field(default_factory=list)   # keys the action returns


@dataclass
class Trigger:
    id:          str
    label:       str
    description: str = ""
    params:      list[Param] = field(default_factory=list)


@dataclass
class OAuthConfig:
    auth_url:      str
    token_url:     str
    scope:         str
    client_id_env: str   # env var name for client ID
    client_secret_env: str
    extra_auth_params: dict[str, str] = field(default_factory=dict)


# ── Base class ────────────────────────────────────────────────────────────────

class BaseConnector(ABC):
    id:          str = ""
    name:        str = ""
    description: str = ""
    icon:        str = ""          # SVG path or icon name
    color:       str = "#FF5500"
    category:    str = "other"     # social | google | messaging | productivity | http
    auth_type:   str = "api_key"   # api_key | oauth2 | both
    oauth:       OAuthConfig = None

    actions:  list[Action]  = []
    triggers: list[Trigger] = []

    # ── Credential field labels ───────────────────────────────────────────────
    # Override to describe what credentials the connector needs
    credential_fields: list[Param] = []

    @abstractmethod
    async def execute(self, action_id: str, params: dict, credentials: dict) -> dict:
        """Execute an action. Returns a dict with output keys."""

    async def validate(self, credentials: dict) -> bool:
        """Validate credentials. Override for custom validation."""
        return bool(credentials)

    def metadata(self) -> dict:
        """Return full connector metadata for the frontend."""
        return {
            "id":          self.id,
            "name":        self.name,
            "description": self.description,
            "icon":        self.icon,
            "color":       self.color,
            "category":    self.category,
            "auth_type":   self.auth_type,
            "has_oauth":   self.oauth is not None,
            "actions":     [self._action_dict(a) for a in self.actions],
            "triggers":    [self._trigger_dict(t) for t in self.triggers],
            "credential_fields": [self._param_dict(p) for p in self.credential_fields],
        }

    def _param_dict(self, p: Param) -> dict:
        return {"name":p.name,"label":p.label,"type":p.type,"required":p.required,
                "default":p.default,"options":p.options,"placeholder":p.placeholder,"hint":p.hint}

    def _action_dict(self, a: Action) -> dict:
        return {"id":a.id,"label":a.label,"description":a.description,
                "params":[self._param_dict(p) for p in a.params],"output_keys":a.output_keys}

    def _trigger_dict(self, t: Trigger) -> dict:
        return {"id":t.id,"label":t.label,"description":t.description,
                "params":[self._param_dict(p) for p in t.params]}
