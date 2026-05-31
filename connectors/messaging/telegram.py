"""connectors/messaging/telegram.py"""
import base64
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param

class TelegramConnector(BaseConnector):
    id="telegram"; name="Telegram"; description="Send messages and files via Telegram bot"; icon="telegram"; color="#26A5E4"; category="messaging"; auth_type="api_key"
    credential_fields=[Param("bot_token","Bot Token","text",placeholder="123456:ABC-DEF..."),Param("chat_id","Default Chat ID","text",placeholder="-100123456789 or @channel")]
    actions=[
        Action("send_message","Send Message","Send a text message",params=[Param("chat_id","Chat ID","text",required=False),Param("text","Message (Markdown ok)","textarea"),Param("parse_mode","Parse mode","select",options=["Markdown","HTML",""],default="Markdown",required=False)],output_keys=["message_id"]),
        Action("send_photo","Send Photo","Send a photo",params=[Param("chat_id","Chat ID","text",required=False),Param("photo","Photo (URL or base64)","text",placeholder="{{image}}"),Param("caption","Caption","text",required=False,placeholder="{{text}}")],output_keys=["message_id"]),
        Action("send_document","Send Document","Send a file",params=[Param("chat_id","Chat ID","text",required=False),Param("document_url","Document URL","text"),Param("caption","Caption","text",required=False)],output_keys=["message_id"]),
    ]
    triggers=[Trigger("new_message","New Message","Fires when the bot receives a message")]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("bot_token",""); default_chat=credentials.get("chat_id","")
        base=f"https://api.telegram.org/bot{token}"
        async with httpx.AsyncClient() as c:
            chat=params.get("chat_id") or default_chat
            if action_id=="send_message":
                text = params.get("text") or params.get("message") or params.get("in") or ""
                if not str(text).strip():
                    raise ValueError("El campo 'text' está vacío — configura el parámetro Message o usa {{in}}")
                text = str(text)[:4096]   # Telegram hard limit
                r=await c.post(f"{base}/sendMessage",json={"chat_id":chat,"text":text,"parse_mode":params.get("parse_mode","Markdown")},timeout=15)
                r.raise_for_status(); return {"message_id":r.json()["result"]["message_id"]}
            if action_id=="send_photo":
                # Acepta {{image}} (canónico) o fallbacks legacy
                photo = str(params.get("photo") or params.get("image") or params.get("photo_url") or params.get("in") or "").strip()
                if not photo:
                    raise ValueError("El campo 'photo' está vacío — usa {{image}} del nodo Image Gen")
                caption = params.get("caption","")
                if photo.startswith("http"):
                    r=await c.post(f"{base}/sendPhoto",json={"chat_id":chat,"photo":photo,"caption":caption},timeout=30)
                else:
                    # base64 (ej. gpt-image-1) → subir como archivo
                    try: img_bytes = base64.b64decode(photo)
                    except Exception: raise ValueError("photo_url no es URL ni base64 válido")
                    r=await c.post(f"{base}/sendPhoto",data={"chat_id":chat,"caption":caption},
                                   files={"photo":("image.png",img_bytes,"image/png")},timeout=60)
                r.raise_for_status(); return {"message_id":r.json()["result"]["message_id"]}
            if action_id=="send_document":
                r=await c.post(f"{base}/sendDocument",json={"chat_id":chat,"document":params["document_url"],"caption":params.get("caption","")},timeout=30)
                r.raise_for_status(); return {"message_id":r.json()["result"]["message_id"]}
        return {}
