"""connectors/http/generic.py"""
import json
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param
from security import validate_public_http_url

class HttpConnector(BaseConnector):
    id="http"; name="HTTP Request"; description="Call any REST API with full control"; icon="globe"; color="#FF0099"; category="http"; auth_type="api_key"
    credential_fields=[
        Param("base_url","Base URL","text",required=False,placeholder="https://api.example.com"),
        Param("auth_header","Auth Header","text",required=False,placeholder="Authorization: Bearer TOKEN"),
        Param("extra_headers","Extra Headers (JSON)","textarea",required=False,placeholder='{"X-API-Key":"value"}'),
    ]
    actions=[
        Action("get","GET Request","Make a GET request",
               params=[Param("url","URL","text",placeholder="https://api.example.com/endpoint"),
                       Param("params","Query params (JSON)","textarea",required=False,placeholder='{"key":"value"}'),
                       Param("headers","Headers (JSON)","textarea",required=False)],
               output_keys=["status","body","headers"]),
        Action("post","POST Request","Make a POST request",
               params=[Param("url","URL","text"),
                       Param("body","Body (JSON)","textarea",required=False),
                       Param("headers","Headers (JSON)","textarea",required=False),
                       Param("content_type","Content-Type","select",options=["application/json","application/x-www-form-urlencoded","multipart/form-data"],default="application/json")],
               output_keys=["status","body","headers"]),
        Action("put","PUT Request","Make a PUT request",
               params=[Param("url","URL","text"),Param("body","Body (JSON)","textarea",required=False)],
               output_keys=["status","body"]),
        Action("delete","DELETE Request","Make a DELETE request",
               params=[Param("url","URL","text")],
               output_keys=["status","body"]),
        Action("webhook_respond","Respond to Webhook","Send a webhook response",
               params=[Param("url","Webhook URL","text"),Param("payload","Payload (JSON)","textarea")],
               output_keys=["status"]),
    ]
    triggers=[
        Trigger("webhook","Webhook Trigger","Receives incoming HTTP requests and triggers the flow"),
    ]

    def _build_headers(self, credentials: dict, extra: dict = None) -> dict:
        headers = {}
        auth = credentials.get("auth_header","")
        if auth and ":" in auth:
            key, val = auth.split(":",1)
            headers[key.strip()] = val.strip()
        try:
            extra_h = json.loads(credentials.get("extra_headers","{}") or "{}")
            headers.update(extra_h)
        except: pass
        if extra:
            try:
                headers.update(json.loads(extra) if isinstance(extra,str) else extra)
            except: pass
        return headers

    async def execute(self, action_id, params, credentials):
        base_url = credentials.get("base_url","").rstrip("/")
        url = params.get("url","")
        used_base_url = False
        if not url.startswith("http") and base_url:
            used_base_url = True
            url = base_url + "/" + url.lstrip("/")
        try:
            url = validate_public_http_url(url)
            if used_base_url:
                validate_public_http_url(base_url)
        except ValueError as e:
            return {"status":0,"body":str(e),"headers":{}}

        headers = self._build_headers(credentials, params.get("headers"))

        async with httpx.AsyncClient(follow_redirects=False) as c:
            try:
                if action_id in ("get",):
                    qp = {}
                    try: qp = json.loads(params.get("params","{}") or "{}")
                    except: pass
                    r = await c.get(url, headers=headers, params=qp, timeout=30)

                elif action_id in ("post","webhook_respond"):
                    body_raw = params.get("body") or params.get("payload","")
                    ct = params.get("content_type","application/json")
                    if ct == "application/json":
                        try: body = json.loads(body_raw)
                        except: body = body_raw
                        r = await c.post(url, headers=headers, json=body if isinstance(body,dict) else None,
                                         content=body_raw.encode() if not isinstance(body,dict) else None,
                                         timeout=30)
                    else:
                        r = await c.post(url, headers=headers, data=body_raw, timeout=30)

                elif action_id == "put":
                    body_raw = params.get("body","")
                    try: body = json.loads(body_raw)
                    except: body = body_raw
                    r = await c.put(url, headers=headers,
                                    json=body if isinstance(body,dict) else None,
                                    content=body_raw.encode() if not isinstance(body,dict) else None,
                                    timeout=30)

                elif action_id == "delete":
                    r = await c.delete(url, headers=headers, timeout=30)

                else:
                    return {"status":0,"body":"Unknown action","headers":{}}

                # Try to parse response as JSON
                try:
                    body_out = r.json()
                except:
                    body_out = r.text[:5000]

                return {
                    "status":  r.status_code,
                    "body":    body_out,
                    "headers": dict(r.headers),
                }

            except httpx.TimeoutException:
                return {"status":408,"body":"Request timed out","headers":{}}
            except Exception as e:
                return {"status":0,"body":str(e),"headers":{}}

    async def validate(self, credentials: dict) -> bool:
        return True  # HTTP connector needs no validation — URL is per-action
