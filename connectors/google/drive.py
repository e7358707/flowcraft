"""connectors/google/drive.py"""
import httpx
from connectors.base import BaseConnector, Action, Param, OAuthConfig

class DriveConnector(BaseConnector):
    id="google_drive"; name="Google Drive"; description="Upload, read and share files"; icon="drive"; color="#4285F4"; category="google"; auth_type="oauth2"
    oauth=OAuthConfig(auth_url="https://accounts.google.com/o/oauth2/v2/auth",token_url="https://oauth2.googleapis.com/token",scope="https://www.googleapis.com/auth/drive.file",client_id_env="GOOGLE_CLIENT_ID",client_secret_env="GOOGLE_CLIENT_SECRET",extra_auth_params={"access_type":"offline","prompt":"consent"})
    credential_fields=[Param("access_token","Access Token","text")]
    actions=[
        Action("list_files","List Files","List recent files",params=[Param("query","Search query","text",required=False)],output_keys=["files","count"]),
        Action("create_doc","Create Document","Create a new Google Doc",params=[Param("title","Title","text"),Param("content","Content","textarea",required=False)],output_keys=["file_id","url"]),
        Action("upload_file","Upload File","Upload a file from a URL",params=[Param("url","File URL","text"),Param("name","File name","text"),Param("folder_id","Folder ID","text",required=False)],output_keys=["file_id","url"]),
    ]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("access_token",""); h={"Authorization":f"Bearer {token}"}
        async with httpx.AsyncClient() as c:
            if action_id=="list_files":
                q=params.get("query","")
                r=await c.get(f"https://www.googleapis.com/drive/v3/files?pageSize=20&q={q}&fields=files(id,name,mimeType,webViewLink)",headers=h,timeout=15)
                r.raise_for_status(); files=r.json().get("files",[])
                return {"files":[{"id":f["id"],"name":f["name"],"url":f.get("webViewLink")} for f in files],"count":len(files)}
            if action_id=="create_doc":
                r=await c.post("https://www.googleapis.com/drive/v3/files",headers={**h,"Content-Type":"application/json"},json={"name":params["title"],"mimeType":"application/vnd.google-apps.document"},timeout=15)
                r.raise_for_status(); d=r.json()
                return {"file_id":d["id"],"url":f"https://docs.google.com/document/d/{d['id']}/edit"}
        return {}
