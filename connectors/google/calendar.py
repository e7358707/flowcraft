"""connectors/google/calendar.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

class CalendarConnector(BaseConnector):
    id="google_calendar"; name="Google Calendar"; description="Create and read calendar events"; icon="calendar"; color="#4285F4"; category="google"; auth_type="oauth2"
    oauth=OAuthConfig(auth_url="https://accounts.google.com/o/oauth2/v2/auth",token_url="https://oauth2.googleapis.com/token",scope="https://www.googleapis.com/auth/calendar",client_id_env="GOOGLE_CLIENT_ID",client_secret_env="GOOGLE_CLIENT_SECRET",extra_auth_params={"access_type":"offline","prompt":"consent"})
    credential_fields=[Param("access_token","Access Token","text")]
    actions=[
        Action("create_event","Create Event","Add an event to your calendar",params=[Param("title","Title","text"),Param("start","Start (ISO 8601)","text",placeholder="2025-01-20T09:00:00"),Param("end","End (ISO 8601)","text",placeholder="2025-01-20T10:00:00"),Param("description","Description","textarea",required=False),Param("location","Location","text",required=False)],output_keys=["event_id","url"]),
        Action("list_events","List Events","Fetch upcoming events",params=[Param("days","Days ahead","number",default=7)],output_keys=["events","count"]),
    ]
    triggers=[Trigger("event_start","Event Starting","Fires 15 minutes before an event starts")]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("access_token",""); h={"Authorization":f"Bearer {token}","Content-Type":"application/json"}
        async with httpx.AsyncClient() as c:
            if action_id=="create_event":
                body={"summary":params["title"],"start":{"dateTime":params["start"],"timeZone":"UTC"},"end":{"dateTime":params["end"],"timeZone":"UTC"}}
                if params.get("description"): body["description"]=params["description"]
                if params.get("location"):    body["location"]=params["location"]
                r=await c.post("https://www.googleapis.com/calendar/v3/calendars/primary/events",headers=h,json=body,timeout=15)
                r.raise_for_status(); d=r.json()
                return {"event_id":d["id"],"url":d.get("htmlLink","")}
            if action_id=="list_events":
                import datetime; now=datetime.datetime.utcnow().isoformat()+"Z"
                r=await c.get(f"https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin={now}&maxResults=20&singleEvents=true&orderBy=startTime",headers=h,timeout=15)
                r.raise_for_status(); evts=r.json().get("items",[])
                return {"events":[{"id":e["id"],"title":e.get("summary"),"start":e.get("start",{}).get("dateTime")} for e in evts],"count":len(evts)}
        return {}
