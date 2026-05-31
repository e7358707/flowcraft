"""connectors/google/gmail.py"""
import base64, httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

class GmailConnector(BaseConnector):
    id="gmail"; name="Gmail"; description="Send emails, read inbox, search messages"; icon="gmail"; color="#EA4335"; category="google"; auth_type="oauth2"
    oauth=OAuthConfig(auth_url="https://accounts.google.com/o/oauth2/v2/auth",token_url="https://oauth2.googleapis.com/token",scope="https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly",client_id_env="GOOGLE_CLIENT_ID",client_secret_env="GOOGLE_CLIENT_SECRET",extra_auth_params={"access_type":"offline","prompt":"consent"})
    credential_fields=[Param("access_token","Access Token","text")]
    actions=[
        Action("send_email","Send Email","Send an email",params=[Param("to","To","text",placeholder="recipient@example.com"),Param("subject","Subject","text"),Param("body","Body","textarea"),Param("html","HTML body (optional)","textarea",required=False)],output_keys=["message_id","thread_id"]),
        Action("search","Search Emails","Search inbox",params=[Param("query","Query","text",placeholder="from:user@example.com subject:invoice")],output_keys=["messages","count"]),
        Action("get_message","Get Message","Fetch a message by ID",params=[Param("message_id","Message ID","text")],output_keys=["from","subject","body","date"]),
    ]
    triggers=[Trigger("new_email","New Email","Fires when a new email arrives matching a filter")]

    async def execute(self,action_id,params,credentials):
        token=credentials.get("access_token","")
        h={"Authorization":f"Bearer {token}"}
        async with httpx.AsyncClient() as c:
            if action_id=="send_email":
                to=params["to"]; subj=params["subject"]; body=params.get("body","")
                raw=f"To: {to}\r\nSubject: {subj}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n{body}"
                encoded=base64.urlsafe_b64encode(raw.encode()).decode()
                r=await c.post("https://gmail.googleapis.com/gmail/v1/users/me/messages/send",headers={**h,"Content-Type":"application/json"},json={"raw":encoded},timeout=15)
                r.raise_for_status(); d=r.json()
                return {"message_id":d.get("id"),"thread_id":d.get("threadId")}
            if action_id=="search":
                q=params.get("query","")
                r=await c.get(f"https://gmail.googleapis.com/gmail/v1/users/me/messages?q={q}&maxResults=10",headers=h,timeout=15)
                r.raise_for_status(); msgs=r.json().get("messages",[])
                return {"messages":[m["id"] for m in msgs],"count":len(msgs)}
            if action_id=="get_message":
                mid=params.get("message_id","")
                r=await c.get(f"https://gmail.googleapis.com/gmail/v1/users/me/messages/{mid}?format=full",headers=h,timeout=15)
                r.raise_for_status(); d=r.json()
                headers_list={hdr["name"]:hdr["value"] for hdr in d.get("payload",{}).get("headers",[])}
                body_data=d.get("payload",{}).get("body",{}).get("data","")
                body=base64.urlsafe_b64decode(body_data+"==").decode() if body_data else ""
                return {"from":headers_list.get("From"),"subject":headers_list.get("Subject"),"body":body,"date":headers_list.get("Date")}
        return {}
