"""connectors/messaging/discord.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param

class DiscordConnector(BaseConnector):
    id="discord"; name="Discord"; description="Send messages and embeds to channels"; icon="discord"; color="#5865F2"; category="messaging"; auth_type="api_key"
    credential_fields=[Param("bot_token","Bot Token","text",placeholder="Your Discord bot token"),Param("webhook_url","Webhook URL (optional)","text",required=False,placeholder="https://discord.com/api/webhooks/...")]
    actions=[
        Action("send_message","Send Message","Send a message to a channel",params=[Param("channel_id","Channel ID","text"),Param("content","Message","textarea")],output_keys=["message_id"]),
        Action("send_embed","Send Embed","Send a rich embed message",params=[Param("channel_id","Channel ID","text"),Param("title","Title","text"),Param("description","Description","textarea"),Param("color","Color (hex)","text",default="FF5500",required=False)],output_keys=["message_id"]),
        Action("send_webhook","Send via Webhook","Send using a webhook URL",params=[Param("content","Message","textarea"),Param("username","Username override","text",required=False)],output_keys=["success"]),
    ]
    triggers=[Trigger("new_message","New Message","Fires when a new message is posted")]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("bot_token",""); webhook=credentials.get("webhook_url","")
        h={"Authorization":f"Bot {token}","Content-Type":"application/json"}
        async with httpx.AsyncClient() as c:
            if action_id=="send_message":
                cid=params["channel_id"]
                r=await c.post(f"https://discord.com/api/v10/channels/{cid}/messages",headers=h,json={"content":params["content"]},timeout=15)
                r.raise_for_status(); return {"message_id":r.json()["id"]}
            if action_id=="send_embed":
                cid=params["channel_id"]; color=int(params.get("color","FF5500").lstrip("#"),16)
                r=await c.post(f"https://discord.com/api/v10/channels/{cid}/messages",headers=h,json={"embeds":[{"title":params["title"],"description":params.get("description",""),"color":color}]},timeout=15)
                r.raise_for_status(); return {"message_id":r.json()["id"]}
            if action_id=="send_webhook" and webhook:
                body={"content":params["content"]}
                if params.get("username"): body["username"]=params["username"]
                r=await c.post(webhook,json=body,timeout=15)
                r.raise_for_status(); return {"success":True}
        return {}
