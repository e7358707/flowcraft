"""connectors/messaging/slack.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

class SlackConnector(BaseConnector):
    id="slack"; name="Slack"; description="Send messages, create channels, post files"; icon="slack"; color="#4A154B"; category="messaging"; auth_type="both"
    oauth=OAuthConfig(auth_url="https://slack.com/oauth/v2/authorize",token_url="https://slack.com/api/oauth.v2.access",scope="chat:write,channels:read,files:write",client_id_env="SLACK_CLIENT_ID",client_secret_env="SLACK_CLIENT_SECRET")
    credential_fields=[Param("bot_token","Bot Token","text",placeholder="xoxb-..."),Param("webhook_url","Webhook URL (optional)","text",required=False,placeholder="https://hooks.slack.com/services/...")]
    actions=[
        Action("send_message","Send Message","Send a message to a channel or DM",params=[Param("channel","Channel","text",placeholder="#general or @username"),Param("text","Message","textarea"),Param("username","Bot username","text",required=False)],output_keys=["ts","channel"]),
        Action("send_blocks","Send Rich Message","Send a message with Block Kit layout",params=[Param("channel","Channel","text"),Param("blocks","Blocks JSON","textarea",placeholder='[{"type":"section","text":{"type":"mrkdwn","text":"Hello"}}]')],output_keys=["ts"]),
        Action("list_channels","List Channels","Get all channels",params=[],output_keys=["channels","count"]),
    ]
    triggers=[Trigger("new_message","New Message","Fires when a message is posted in a channel")]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("bot_token",""); h={"Authorization":f"Bearer {token}","Content-Type":"application/json; charset=utf-8"}
        async with httpx.AsyncClient() as c:
            if action_id=="send_message":
                body={"channel":params["channel"],"text":params["text"]}
                if params.get("username"): body["username"]=params["username"]
                r=await c.post("https://slack.com/api/chat.postMessage",headers=h,json=body,timeout=15)
                r.raise_for_status(); d=r.json()
                if not d.get("ok"): raise ValueError(d.get("error","Slack error"))
                return {"ts":d["ts"],"channel":d["channel"]}
            if action_id=="list_channels":
                r=await c.get("https://slack.com/api/conversations.list",headers=h,timeout=15)
                r.raise_for_status(); chs=r.json().get("channels",[])
                return {"channels":[{"id":ch["id"],"name":ch["name"]} for ch in chs],"count":len(chs)}
        return {}
