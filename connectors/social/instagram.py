"""connectors/social/instagram.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

# Graph API v19 — funciona con Facebook Login (instagram_content_publishing scope)
BASE = "https://graph.facebook.com/v19.0"


def _raise(r, context=""):
    if not r.is_success:
        try:  body = r.json()
        except: body = r.text[:300]
        raise ValueError(f"Instagram API {r.status_code} [{context}]: {body}")


class InstagramConnector(BaseConnector):
    id          = "instagram"
    name        = "Instagram"
    description = "Publish photos, reels, reply comments via Facebook Login"
    icon        = "instagram"
    color       = "#E1306C"
    category    = "social"
    auth_type   = "both"

    oauth = OAuthConfig(
        auth_url          = "https://www.facebook.com/v19.0/dialog/oauth",
        token_url         = "https://graph.facebook.com/v19.0/oauth/access_token",
        scope             = "instagram_basic,instagram_content_publishing,"
                            "instagram_manage_messages,pages_show_list",
        client_id_env     = "FACEBOOK_APP_ID",
        client_secret_env = "FACEBOOK_APP_SECRET",
    )

    credential_fields = [
        Param("access_token", "Access Token", "text",
              placeholder="EAAxxxxxxxxx… (User o Page token con instagram_content_publishing)"),
        Param("account_id",   "IG Business Account ID", "text",
              placeholder="17841400000000000 — ver en Meta Business Suite → Instagram account"),
    ]

    actions = [
        Action("post_photo", "Post Photo", "Publish a photo post",
               params=[Param("image_url", "Image URL", "text",
                             placeholder="URL pública de la imagen (https://...)"),
                       Param("caption",   "Caption",   "textarea",
                             placeholder="Usa {{text}} para el texto generado"),
                       Param("hashtags",  "Hashtags",  "text", required=False,
                             placeholder="#ai #automatizacion")],
               output_keys=["media_id", "permalink"]),

        Action("post_reel", "Post Reel", "Publish a video reel",
               params=[Param("video_url", "Video URL",       "text"),
                       Param("caption",   "Caption",         "textarea"),
                       Param("cover_url", "Cover Image URL", "text", required=False)],
               output_keys=["media_id", "permalink"]),

        Action("reply_comment", "Reply to Comment", "Reply to an Instagram comment",
               params=[Param("comment_id", "Comment ID", "text"),
                       Param("message",    "Reply text", "textarea")],
               output_keys=["reply_id"]),

        Action("get_insights", "Get Post Insights", "Fetch engagement metrics for a post",
               params=[Param("media_id", "Media ID", "text")],
               output_keys=["impressions", "reach", "likes", "comments", "saves"]),

        Action("get_profile", "Get Profile", "Fetch account info and follower count",
               params=[],
               output_keys=["username", "followers", "media_count"]),
    ]

    triggers = [
        Trigger("new_comment", "New Comment",
                "Fires when someone comments on your post"),
    ]

    async def execute(self, action_id: str, params: dict, credentials: dict) -> dict:
        token  = credentials.get("access_token", "")
        acc_id = credentials.get("account_id", "")
        if not token:
            raise ValueError("Falta 'access_token' en las credenciales de Instagram")

        async with httpx.AsyncClient() as client:

            if action_id == "post_photo":
                image_url = str(params.get("image_url") or "").strip()
                if not image_url:
                    raise ValueError("El campo 'image_url' está vacío — Instagram requiere URL pública")
                caption = params.get("caption") or params.get("text") or params.get("in") or ""
                if params.get("hashtags"):
                    caption = f"{caption}\n{params['hashtags']}"

                # Step 1: crear container
                r = await client.post(
                    f"{BASE}/{acc_id}/media",
                    params={"access_token": token},
                    json={"image_url": image_url, "caption": str(caption)},
                    timeout=30)
                _raise(r, "create_container")
                container_id = r.json()["id"]

                # Step 2: publicar
                r2 = await client.post(
                    f"{BASE}/{acc_id}/media_publish",
                    params={"access_token": token},
                    json={"creation_id": container_id},
                    timeout=30)
                _raise(r2, "media_publish")
                media_id = r2.json()["id"]
                return {"media_id": media_id,
                        "permalink": f"https://www.instagram.com/p/{media_id}/"}

            if action_id == "post_reel":
                video_url = str(params.get("video_url") or "").strip()
                if not video_url:
                    raise ValueError("El campo 'video_url' está vacío")
                caption = params.get("caption") or params.get("in") or ""
                body = {"media_type": "REELS", "video_url": video_url,
                        "caption": str(caption)}
                if params.get("cover_url"):
                    body["cover_url"] = params["cover_url"]

                r = await client.post(
                    f"{BASE}/{acc_id}/media",
                    params={"access_token": token},
                    json=body, timeout=60)
                _raise(r, "create_reel_container")
                container_id = r.json()["id"]

                r2 = await client.post(
                    f"{BASE}/{acc_id}/media_publish",
                    params={"access_token": token},
                    json={"creation_id": container_id},
                    timeout=30)
                _raise(r2, "publish_reel")
                return {"media_id": r2.json()["id"], "permalink": ""}

            if action_id == "reply_comment":
                comment_id = params.get("comment_id", "")
                msg = params.get("message") or params.get("in") or ""
                if not str(msg).strip():
                    raise ValueError("El campo 'message' está vacío")
                r = await client.post(
                    f"{BASE}/{comment_id}/replies",
                    params={"access_token": token},
                    json={"message": str(msg)},
                    timeout=15)
                _raise(r, "reply_comment")
                return {"reply_id": r.json()["id"]}

            if action_id == "get_insights":
                mid = params.get("media_id", "")
                r = await client.get(
                    f"{BASE}/{mid}/insights",
                    params={"metric": "impressions,reach,likes,comments,saved",
                            "access_token": token},
                    timeout=15)
                _raise(r, "get_insights")
                data = {m["name"]: m["values"][0]["value"]
                        for m in r.json().get("data", [])}
                return {
                    "impressions": data.get("impressions", 0),
                    "reach":       data.get("reach", 0),
                    "likes":       data.get("likes", 0),
                    "comments":    data.get("comments", 0),
                    "saves":       data.get("saved", 0),
                }

            if action_id == "get_profile":
                r = await client.get(
                    f"{BASE}/{acc_id}",
                    params={"fields": "username,followers_count,media_count",
                            "access_token": token},
                    timeout=15)
                _raise(r, "get_profile")
                d = r.json()
                return {
                    "username":    d.get("username", ""),
                    "followers":   d.get("followers_count", 0),
                    "media_count": d.get("media_count", 0),
                }

        return {}

    async def validate(self, credentials: dict) -> bool:
        return bool(
            credentials.get("access_token", "").strip() and
            credentials.get("account_id", "").strip()
        )
