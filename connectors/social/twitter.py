"""connectors/social/twitter.py"""
import hmac, hashlib, base64, time, secrets, urllib.parse
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig


def _oauth1_header(method: str, url: str,
                   consumer_key: str, consumer_secret: str,
                   token: str, token_secret: str) -> str:
    """Genera el header Authorization para OAuth 1.0a (HMAC-SHA1).
    Para cuerpos JSON no se incluyen body params en la firma."""
    enc = lambda s: urllib.parse.quote(str(s), safe="")
    oauth = {
        "oauth_consumer_key":     consumer_key,
        "oauth_nonce":            secrets.token_hex(16),
        "oauth_signature_method": "HMAC-SHA1",
        "oauth_timestamp":        str(int(time.time())),
        "oauth_token":            token,
        "oauth_version":          "1.0",
    }
    sorted_params = "&".join(f"{enc(k)}={enc(v)}" for k, v in sorted(oauth.items()))
    base_string    = "&".join([method.upper(), enc(url), enc(sorted_params)])
    signing_key    = f"{enc(consumer_secret)}&{enc(token_secret)}"
    sig = base64.b64encode(
        hmac.new(signing_key.encode(), base_string.encode(), hashlib.sha1).digest()
    ).decode()
    oauth["oauth_signature"] = sig
    return "OAuth " + ", ".join(f'{enc(k)}="{enc(v)}"' for k, v in sorted(oauth.items()))


class TwitterConnector(BaseConnector):
    id          = "twitter"
    name        = "X (Twitter)"
    description = "Post tweets, threads and fetch analytics"
    icon        = "twitter"
    color       = "#1DA1F2"
    category    = "social"
    auth_type   = "both"

    oauth = OAuthConfig(
        auth_url          = "https://twitter.com/i/oauth2/authorize",
        token_url         = "https://api.twitter.com/2/oauth2/token",
        scope             = "tweet.read tweet.write users.read offline.access",
        client_id_env     = "TWITTER_CLIENT_ID",
        client_secret_env = "TWITTER_CLIENT_SECRET",
    )

    credential_fields = [
        Param("bearer_token",  "Bearer Token",       "text",               placeholder="AAAAAAAAAAAAAAAAAAAAAl..."),
        Param("api_key",       "Consumer Key",        "text", required=False, placeholder="Claves OAuth 1.0 → Consumer Key"),
        Param("api_secret",    "Consumer Secret",     "text", required=False, placeholder="Claves OAuth 1.0 → Consumer Secret"),
        Param("access_token",  "Access Token",        "text", required=False, placeholder="Claves OAuth 1.0 → Access Token"),
        Param("access_secret", "Access Token Secret", "text", required=False, placeholder="Claves OAuth 1.0 → Access Token Secret"),
    ]

    actions = [
        Action("post_tweet",  "Post Tweet",  "Post a single tweet (with optional image)",
               params=[Param("text","Tweet text","textarea",placeholder="What's happening? (max 280 chars)"),
                       Param("image","Image (URL or base64)","text",required=False,placeholder="{{image}}")],
               output_keys=["tweet_id","url"]),
        Action("post_thread", "Post Thread", "Post a multi-tweet thread",
               params=[Param("tweets","Tweets (one per line)","textarea",placeholder="Tweet 1\nTweet 2\nTweet 3")],
               output_keys=["first_tweet_id","count"]),
        Action("get_metrics", "Get Tweet Metrics", "Fetch likes, retweets and impressions",
               params=[Param("tweet_id","Tweet ID","text")],
               output_keys=["likes","retweets","impressions","replies"]),
        Action("delete_tweet","Delete Tweet","Delete a tweet by ID",
               params=[Param("tweet_id","Tweet ID","text")],
               output_keys=["deleted"]),
    ]

    triggers = [
        Trigger("new_mention", "New Mention", "Fires when your account is mentioned"),
        Trigger("new_follower","New Follower","Fires when someone follows you"),
    ]

    async def execute(self, action_id: str, params: dict, credentials: dict) -> dict:
        bearer       = credentials.get("bearer_token","")
        api_key      = credentials.get("api_key","")
        api_secret   = credentials.get("api_secret","")
        acc_token    = credentials.get("access_token","")
        acc_secret   = credentials.get("access_secret","")
        has_oauth1   = all([api_key, api_secret, acc_token, acc_secret])

        def write_headers(method: str, url: str, content_type: str = "application/json") -> dict:
            """Para acciones de escritura: usa OAuth 1.0a si hay credenciales, si no Bearer."""
            if has_oauth1:
                h = {"Authorization": _oauth1_header(method, url, api_key, api_secret,
                                                     acc_token, acc_secret)}
                if content_type:
                    h["Content-Type"] = content_type
                return h
            return {"Authorization": f"Bearer {bearer}", "Content-Type": content_type}

        read_headers = {"Authorization": f"Bearer {bearer}", "Content-Type": "application/json"}

        async with httpx.AsyncClient() as client:
            if action_id == "post_tweet":
                url  = "https://api.twitter.com/2/tweets"
                text = params.get("text") or params.get("in") or ""
                if not str(text).strip():
                    raise ValueError("El campo 'text' está vacío — configura Tweet text o usa {{in}}")

                # Subir imagen si se proporcionó (requiere OAuth 1.0a)
                media_ids = []
                # Acepta {{image}} (canónico), o fallbacks legacy
                image_val = str(
                    params.get("image") or params.get("image_b64") or params.get("image_url") or ""
                ).strip()

                img_bytes = None
                if image_val and has_oauth1:
                    if image_val.startswith("http"):           # URL externa
                        img_r = await client.get(image_val, timeout=30, follow_redirects=True)
                        if img_r.is_success:
                            img_bytes = img_r.content
                    else:                                      # base64 (gpt-image-1)
                        try: img_bytes = base64.b64decode(image_val)
                        except Exception: pass

                if img_bytes:
                    upload_url = "https://upload.twitter.com/1.1/media/upload.json"
                    up_r = await client.post(
                        upload_url,
                        headers=write_headers("POST", upload_url, content_type=""),
                        files={"media": img_bytes},
                        timeout=60,
                    )
                    if not up_r.is_success:
                        try: ub = up_r.json()
                        except: ub = up_r.text[:200]
                        raise ValueError(f"Twitter media upload {up_r.status_code}: {ub}")
                    media_ids.append(up_r.json()["media_id_string"])

                body = {"text": str(text)[:280]}
                if media_ids:
                    body["media"] = {"media_ids": media_ids}

                r = await client.post(url, headers=write_headers("POST", url),
                                      json=body, timeout=15)
                if not r.is_success:
                    try: body = r.json()
                    except: body = r.text[:300]
                    raise ValueError(f"Twitter API {r.status_code}: {body}")
                data = r.json()["data"]
                return {"tweet_id": data["id"],
                        "url": f"https://twitter.com/i/status/{data['id']}"}

            if action_id == "post_thread":
                url    = "https://api.twitter.com/2/tweets"
                tweets = [t.strip() for t in params.get("tweets","").split("\n") if t.strip()]
                first_id = reply_to = None
                for i, tweet_text in enumerate(tweets):
                    body = {"text": tweet_text[:280]}
                    if reply_to:
                        body["reply"] = {"in_reply_to_tweet_id": reply_to}
                    r = await client.post(url, headers=write_headers("POST", url),
                                          json=body, timeout=15)
                    if not r.is_success:
                        try: rb = r.json()
                        except: rb = r.text[:300]
                        raise ValueError(f"Twitter API {r.status_code}: {rb}")
                    tid = r.json()["data"]["id"]
                    if i == 0: first_id = tid
                    reply_to = tid
                return {"first_tweet_id": first_id, "count": len(tweets)}

            if action_id == "get_metrics":
                tid = params.get("tweet_id","")
                r = await client.get(
                    f"https://api.twitter.com/2/tweets/{tid}?tweet.fields=public_metrics",
                    headers=read_headers, timeout=15)
                r.raise_for_status()
                m = r.json()["data"]["public_metrics"]
                return {"likes": m["like_count"], "retweets": m["retweet_count"],
                        "impressions": m.get("impression_count", 0), "replies": m["reply_count"]}

            if action_id == "delete_tweet":
                url = f"https://api.twitter.com/2/tweets/{params.get('tweet_id','')}"
                r = await client.delete(url, headers=write_headers("DELETE", url), timeout=15)
                if not r.is_success:
                    try: body = r.json()
                    except: body = r.text[:300]
                    raise ValueError(f"Twitter API {r.status_code}: {body}")
                return {"deleted": True}

        return {}

    async def validate(self, credentials: dict) -> bool:
        # Solo verificamos que el Bearer Token esté presente.
        # La validación real ocurre al ejecutar acciones.
        return bool(credentials.get("bearer_token", "").strip())
