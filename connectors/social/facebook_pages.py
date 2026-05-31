"""connectors/social/facebook_pages.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

BASE = "https://graph.facebook.com/v19.0"


def _raise(r, context=""):
    if not r.is_success:
        try:  body = r.json()
        except: body = r.text[:300]
        raise ValueError(f"Facebook API {r.status_code} [{context}]: {body}")


class FacebookPagesConnector(BaseConnector):
    id          = "facebook"
    name        = "Facebook Pages"
    description = "Publish posts, reply comments and manage page inbox"
    icon        = "facebook"
    color       = "#1877F2"
    category    = "social"
    auth_type   = "both"

    oauth = OAuthConfig(
        auth_url          = "https://www.facebook.com/v19.0/dialog/oauth",
        token_url         = "https://graph.facebook.com/v19.0/oauth/access_token",
        scope             = "pages_show_list,pages_read_engagement,pages_manage_posts,"
                            "pages_manage_engagement,pages_messaging",
        client_id_env     = "FACEBOOK_APP_ID",
        client_secret_env = "FACEBOOK_APP_SECRET",
    )

    credential_fields = [
        Param("page_access_token", "Page Access Token", "text",
              placeholder="EAAxxxxxxxxx… (Graph API Explorer → Get Token → Page Token)"),
        Param("page_id", "Page ID", "text",
              placeholder="123456789012345"),
    ]

    actions = [
        Action("post_to_page", "Post to Page", "Publish a text post on the Page",
               params=[Param("message", "Message", "textarea",
                             placeholder="Texto del post (usa {{text}} para el contenido generado)")],
               output_keys=["post_id", "url"]),

        Action("post_photo_to_page", "Post Photo to Page", "Publish a photo + caption on the Page",
               params=[Param("image_url", "Image URL", "text", placeholder="https://..."),
                       Param("message",   "Caption",   "textarea", required=False)],
               output_keys=["post_id", "url"]),

        Action("reply_to_comment", "Reply to Comment", "Reply to a comment on any page post",
               params=[Param("comment_id", "Comment ID", "text"),
                       Param("message",    "Reply text", "textarea")],
               output_keys=["comment_id"]),

        Action("hide_comment", "Hide Comment", "Hide a comment from public view",
               params=[Param("comment_id", "Comment ID", "text")],
               output_keys=["hidden"]),

        Action("reply_to_inbox_message", "Reply to Inbox Message",
               "Reply to a visitor message in the page inbox",
               params=[Param("recipient_id", "Recipient PSID", "text",
                             placeholder="ID del usuario obtenido del webhook"),
                       Param("message", "Message", "textarea")],
               output_keys=["message_id"]),
    ]

    triggers = [
        Trigger("new_comment", "New Comment",
                "Fires when someone comments on a page post"),
        Trigger("new_message", "New Page Message",
                "Fires when someone sends a message to the page inbox"),
    ]

    async def execute(self, action_id: str, params: dict, credentials: dict) -> dict:
        token   = credentials.get("page_access_token", "")
        page_id = credentials.get("page_id", "")
        if not token:
            raise ValueError("Falta 'page_access_token' en las credenciales")

        async with httpx.AsyncClient() as client:

            if action_id in ("post_to_page", "post_text"):
                msg = params.get("message") or params.get("text") or params.get("in") or ""
                if not str(msg).strip():
                    raise ValueError("El campo 'message' está vacío")
                r = await client.post(
                    f"{BASE}/{page_id}/feed",
                    params={"access_token": token},
                    json={"message": str(msg)},
                    timeout=15)
                _raise(r, "post_text")
                pid = r.json()["id"]
                # pid format: "{page_id}_{post_id}"
                parts = pid.split("_", 1)
                fb_url = f"https://www.facebook.com/permalink.php?story_fbid={parts[-1]}&id={parts[0]}" if len(parts)==2 else ""
                return {"post_id": pid, "url": fb_url}

            if action_id in ("post_photo_to_page", "post_photo"):
                image_url = str(params.get("image_url") or "").strip()
                if not image_url:
                    raise ValueError("El campo 'image_url' está vacío")
                r = await client.post(
                    f"{BASE}/{page_id}/photos",
                    params={"access_token": token},
                    json={"url": image_url, "message": params.get("message", "")},
                    timeout=30)
                _raise(r, "post_photo")
                d = r.json()
                post_id = d.get("post_id") or d.get("id", "")
                return {"post_id": post_id, "url": ""}

            if action_id in ("reply_to_comment", "reply_comment"):
                comment_id = params.get("comment_id", "")
                msg = params.get("message") or params.get("in") or ""
                if not str(msg).strip():
                    raise ValueError("El campo 'message' está vacío")
                r = await client.post(
                    f"{BASE}/{comment_id}/comments",
                    params={"access_token": token},
                    json={"message": str(msg)},
                    timeout=15)
                _raise(r, "reply_comment")
                return {"comment_id": r.json()["id"]}

            if action_id == "hide_comment":
                comment_id = params.get("comment_id", "")
                r = await client.post(
                    f"{BASE}/{comment_id}",
                    params={"access_token": token},
                    json={"is_hidden": True},
                    timeout=15)
                _raise(r, "hide_comment")
                return {"hidden": True}

            if action_id in ("reply_to_inbox_message", "reply_message"):
                recipient_id = params.get("recipient_id", "")
                msg = params.get("message") or params.get("in") or ""
                r = await client.post(
                    f"{BASE}/me/messages",
                    params={"access_token": token},
                    json={
                        "recipient":      {"id": recipient_id},
                        "message":        {"text": str(msg)[:2000]},
                        "messaging_type": "RESPONSE",
                    },
                    timeout=15)
                _raise(r, "reply_message")
                return {"message_id": r.json().get("message_id", "")}

        return {}

    async def validate(self, credentials: dict) -> bool:
        return bool(
            credentials.get("page_access_token", "").strip() and
            credentials.get("page_id", "").strip()
        )
