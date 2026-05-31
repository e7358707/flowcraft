"""connectors/social/tiktok.py"""
import httpx
from connectors.base import BaseConnector, Action, Trigger, Param, OAuthConfig

class TikTokConnector(BaseConnector):
    id="tiktok"; name="TikTok"; description="Post videos and fetch analytics"; icon="tiktok"; color="#010101"; category="social"; auth_type="oauth2"
    oauth=OAuthConfig(auth_url="https://www.tiktok.com/v2/auth/authorize/",token_url="https://open.tiktokapis.com/v2/oauth/token/",scope="user.info.basic,video.publish,video.upload",client_id_env="TIKTOK_CLIENT_KEY",client_secret_env="TIKTOK_CLIENT_SECRET")
    credential_fields=[Param("access_token","Access Token","text")]
    actions=[
        Action("post_video","Post Video","Publish a video to TikTok",params=[Param("video_path","Video file path","text"),Param("caption","Caption","textarea"),Param("privacy","Privacy",  "select",options=["PUBLIC_TO_EVERYONE","MUTUAL_FOLLOW_FRIENDS","SELF_ONLY"],default="PUBLIC_TO_EVERYONE")],output_keys=["publish_id","status"]),
        Action("get_user_info","Get User Info","Fetch profile info",params=[],output_keys=["display_name","follower_count","following_count","likes_count"]),
    ]
    async def execute(self,action_id,params,credentials):
        token=credentials.get("access_token","")
        headers={"Authorization":f"Bearer {token}","Content-Type":"application/json"}
        async with httpx.AsyncClient() as c:
            if action_id=="get_user_info":
                r=await c.get("https://open.tiktokapis.com/v2/user/info/?fields=display_name,follower_count,following_count,likes_count",headers=headers,timeout=15)
                r.raise_for_status(); d=r.json().get("data",{}).get("user",{})
                return {"display_name":d.get("display_name"),"follower_count":d.get("follower_count",0),"following_count":d.get("following_count",0),"likes_count":d.get("likes_count",0)}
            if action_id=="post_video":
                import os; path=params.get("video_path","")
                size=os.path.getsize(path) if os.path.exists(path) else 0
                r=await c.post("https://open.tiktokapis.com/v2/post/publish/video/init/",headers=headers,json={"post_info":{"title":params.get("caption","")[:2200],"privacy_level":params.get("privacy","PUBLIC_TO_EVERYONE")},"source_info":{"source":"FILE_UPLOAD","video_size":size,"chunk_size":size,"total_chunk_count":1}},timeout=30)
                r.raise_for_status(); d=r.json().get("data",{})
                return {"publish_id":d.get("publish_id"),"status":"initiated"}
        return {}
