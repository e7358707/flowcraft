"""connectors/productivity/sheets.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

BASE = "https://sheets.googleapis.com/v4/spreadsheets"

class SheetsConnector(BaseConnector):
    id="google_sheets"; name="Google Sheets"; description="Read and write spreadsheet data"; icon="sheets"; color="#34A853"; category="productivity"; auth_type="oauth2"
    oauth=OAuthConfig(
        auth_url="https://accounts.google.com/o/oauth2/v2/auth",
        token_url="https://oauth2.googleapis.com/token",
        scope="https://www.googleapis.com/auth/spreadsheets",
        client_id_env="GOOGLE_CLIENT_ID",
        client_secret_env="GOOGLE_CLIENT_SECRET",
        extra_auth_params={"access_type":"offline","prompt":"consent"},
    )
    credential_fields=[Param("access_token","Access Token","text")]
    actions=[
        Action("read_range","Read Range","Read cells from a sheet",
               params=[Param("spreadsheet_id","Spreadsheet ID","text"),Param("range","Range","text",placeholder="Sheet1!A1:D10")],
               output_keys=["values","rows","cols"]),
        Action("append_row","Append Row","Add a row at the end of a sheet",
               params=[Param("spreadsheet_id","Spreadsheet ID","text"),Param("sheet","Sheet name","text",default="Sheet1"),Param("values","Values (comma separated)","text",placeholder="Name,Email,Date")],
               output_keys=["updated_range","updates"]),
        Action("write_range","Write Range","Write data to a range",
               params=[Param("spreadsheet_id","Spreadsheet ID","text"),Param("range","Range","text",placeholder="Sheet1!A1"),Param("values","Values (JSON 2D array)","textarea",placeholder='[["A","B"],["1","2"]]')],
               output_keys=["updated_cells"]),
        Action("clear_range","Clear Range","Clear cells in a range",
               params=[Param("spreadsheet_id","Spreadsheet ID","text"),Param("range","Range","text")],
               output_keys=["cleared"]),
        Action("create_sheet","Create Spreadsheet","Create a new spreadsheet",
               params=[Param("title","Title","text")],
               output_keys=["spreadsheet_id","url"]),
    ]
    triggers=[Trigger("row_added","Row Added","Fires when a new row is appended")]

    async def execute(self, action_id, params, credentials):
        import json
        token = credentials.get("access_token","")
        h = {"Authorization":f"Bearer {token}","Content-Type":"application/json"}
        sid = params.get("spreadsheet_id","")

        async with httpx.AsyncClient() as c:
            if action_id == "read_range":
                r = await c.get(f"{BASE}/{sid}/values/{params['range']}", headers=h, timeout=15)
                r.raise_for_status(); d = r.json()
                vals = d.get("values",[])
                return {"values":vals,"rows":len(vals),"cols":len(vals[0]) if vals else 0}

            if action_id == "append_row":
                vals = [[v.strip() for v in params.get("values","").split(",")]]
                rng  = f"{params.get('sheet','Sheet1')}!A1"
                r = await c.post(f"{BASE}/{sid}/values/{rng}:append?valueInputOption=USER_ENTERED",
                                 headers=h, json={"values":vals}, timeout=15)
                r.raise_for_status(); d = r.json()
                return {"updated_range":d.get("updates",{}).get("updatedRange",""),"updates":d.get("updates",{}).get("updatedRows",0)}

            if action_id == "write_range":
                vals = json.loads(params.get("values","[]"))
                r = await c.put(f"{BASE}/{sid}/values/{params['range']}?valueInputOption=USER_ENTERED",
                                headers=h, json={"values":vals}, timeout=15)
                r.raise_for_status()
                return {"updated_cells":r.json().get("updatedCells",0)}

            if action_id == "clear_range":
                r = await c.post(f"{BASE}/{sid}/values/{params['range']}:clear", headers=h, timeout=15)
                r.raise_for_status()
                return {"cleared":True}

            if action_id == "create_sheet":
                r = await c.post(BASE, headers=h, json={"properties":{"title":params["title"]}}, timeout=15)
                r.raise_for_status(); d = r.json()
                return {"spreadsheet_id":d["spreadsheetId"],"url":d.get("spreadsheetUrl","")}
        return {}
