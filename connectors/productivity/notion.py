"""connectors/productivity/notion.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param

BASE = "https://api.notion.com/v1"
VER  = "2022-06-28"

class NotionConnector(BaseConnector):
    id="notion"; name="Notion"; description="Create pages, read databases and append blocks"; icon="notion"; color="#000000"; category="productivity"; auth_type="api_key"
    credential_fields=[Param("integration_token","Integration Token","text",placeholder="secret_...")]
    actions=[
        Action("create_page","Create Page","Create a new page in a database",
               params=[Param("database_id","Database ID","text"),Param("title","Title","text"),Param("content","Content (Markdown)","textarea",required=False),Param("properties","Extra properties (JSON)","textarea",required=False)],
               output_keys=["page_id","url"]),
        Action("query_database","Query Database","Fetch rows from a database",
               params=[Param("database_id","Database ID","text"),Param("filter","Filter (JSON)","textarea",required=False),Param("limit","Max results","number",default=10)],
               output_keys=["results","count"]),
        Action("append_block","Append Content","Append blocks to a page",
               params=[Param("page_id","Page ID","text"),Param("text","Text to append","textarea")],
               output_keys=["block_id"]),
        Action("get_page","Get Page","Fetch a page by ID",
               params=[Param("page_id","Page ID","text")],
               output_keys=["title","url","properties"]),
    ]
    triggers=[Trigger("new_page","New Page","Fires when a page is added to a database")]

    def _headers(self, token):
        return {"Authorization":f"Bearer {token}","Notion-Version":VER,"Content-Type":"application/json"}

    async def execute(self, action_id, params, credentials):
        token = credentials.get("integration_token","")
        h = self._headers(token)
        async with httpx.AsyncClient() as c:
            if action_id == "create_page":
                import json
                extra = {}
                if params.get("properties"):
                    try: extra = json.loads(params["properties"])
                    except: pass
                body = {
                    "parent": {"database_id": params["database_id"]},
                    "properties": {
                        "title": {"title": [{"text": {"content": params["title"]}}]},
                        **extra
                    }
                }
                if params.get("content"):
                    body["children"] = [{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"text":{"content":params["content"][:2000]}}]}}]
                r = await c.post(f"{BASE}/pages", headers=h, json=body, timeout=15)
                r.raise_for_status(); d = r.json()
                return {"page_id": d["id"], "url": d.get("url","")}

            if action_id == "query_database":
                import json
                body = {"page_size": int(params.get("limit",10))}
                if params.get("filter"):
                    try: body["filter"] = json.loads(params["filter"])
                    except: pass
                r = await c.post(f"{BASE}/databases/{params['database_id']}/query", headers=h, json=body, timeout=15)
                r.raise_for_status(); results = r.json().get("results",[])
                simplified = [{"id":p["id"],"url":p.get("url"),"properties":{k:v for k,v in p.get("properties",{}).items()}} for p in results]
                return {"results": simplified, "count": len(results)}

            if action_id == "append_block":
                body = {"children":[{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"text":{"content":params["text"][:2000]}}]}}]}
                r = await c.patch(f"{BASE}/blocks/{params['page_id']}/children", headers=h, json=body, timeout=15)
                r.raise_for_status(); d = r.json()
                return {"block_id": d.get("results",[{}])[0].get("id","")}

            if action_id == "get_page":
                r = await c.get(f"{BASE}/pages/{params['page_id']}", headers=h, timeout=15)
                r.raise_for_status(); d = r.json()
                title = ""
                for prop in d.get("properties",{}).values():
                    if prop.get("type") == "title":
                        title = prop.get("title",[{}])[0].get("plain_text","")
                        break
                return {"title": title, "url": d.get("url",""), "properties": d.get("properties",{})}
        return {}
