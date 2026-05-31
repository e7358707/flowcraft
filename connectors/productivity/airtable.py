"""connectors/productivity/airtable.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param

BASE = "https://api.airtable.com/v0"

class AirtableConnector(BaseConnector):
    id="airtable"; name="Airtable"; description="Read and write records in Airtable bases"; icon="airtable"; color="#18BFFF"; category="productivity"; auth_type="api_key"
    credential_fields=[
        Param("api_key","Personal Access Token","text",placeholder="patXXXXXXXX..."),
        Param("base_id","Base ID","text",placeholder="appXXXXXXXX"),
    ]
    actions=[
        Action("list_records","List Records","Fetch records from a table",
               params=[Param("table","Table name","text"),Param("filter","Filter formula","text",required=False,placeholder='{Status}="Active"'),Param("limit","Max records","number",default=20)],
               output_keys=["records","count"]),
        Action("create_record","Create Record","Add a new record",
               params=[Param("table","Table name","text"),Param("fields","Fields (JSON)","textarea",placeholder='{"Name":"Value","Status":"Active"}')],
               output_keys=["record_id","created_at"]),
        Action("update_record","Update Record","Update an existing record",
               params=[Param("table","Table name","text"),Param("record_id","Record ID","text",placeholder="recXXXXXXXX"),Param("fields","Fields to update (JSON)","textarea")],
               output_keys=["record_id","updated"]),
        Action("delete_record","Delete Record","Delete a record by ID",
               params=[Param("table","Table name","text"),Param("record_id","Record ID","text")],
               output_keys=["deleted"]),
        Action("search_records","Search Records","Search records by field value",
               params=[Param("table","Table name","text"),Param("field","Field name","text"),Param("value","Value to search","text")],
               output_keys=["records","count"]),
    ]
    triggers=[Trigger("new_record","New Record","Fires when a record is added")]

    async def execute(self, action_id, params, credentials):
        import json
        token   = credentials.get("api_key","")
        base_id = credentials.get("base_id","")
        h = {"Authorization":f"Bearer {token}","Content-Type":"application/json"}

        async with httpx.AsyncClient() as c:
            table = params.get("table","").replace(" ","%20")

            if action_id == "list_records":
                query = f"?maxRecords={params.get('limit',20)}"
                if params.get("filter"):
                    from urllib.parse import quote
                    query += f"&filterByFormula={quote(params['filter'])}"
                r = await c.get(f"{BASE}/{base_id}/{table}{query}", headers=h, timeout=15)
                r.raise_for_status(); recs = r.json().get("records",[])
                return {"records": [{"id":rec["id"],"fields":rec["fields"]} for rec in recs], "count":len(recs)}

            if action_id == "create_record":
                fields = json.loads(params.get("fields","{}"))
                r = await c.post(f"{BASE}/{base_id}/{table}", headers=h, json={"fields":fields}, timeout=15)
                r.raise_for_status(); d = r.json()
                return {"record_id":d["id"],"created_at":d.get("createdTime","")}

            if action_id == "update_record":
                fields = json.loads(params.get("fields","{}"))
                rid = params.get("record_id","")
                r = await c.patch(f"{BASE}/{base_id}/{table}/{rid}", headers=h, json={"fields":fields}, timeout=15)
                r.raise_for_status()
                return {"record_id":rid,"updated":True}

            if action_id == "delete_record":
                rid = params.get("record_id","")
                r = await c.delete(f"{BASE}/{base_id}/{table}/{rid}", headers=h, timeout=15)
                r.raise_for_status()
                return {"deleted":True}

            if action_id == "search_records":
                from urllib.parse import quote
                formula = quote(f"{{{params['field']}}}=\"{params['value']}\"")
                r = await c.get(f"{BASE}/{base_id}/{table}?filterByFormula={formula}", headers=h, timeout=15)
                r.raise_for_status(); recs = r.json().get("records",[])
                return {"records":[{"id":rec["id"],"fields":rec["fields"]} for rec in recs],"count":len(recs)}
        return {}
