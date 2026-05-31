import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import {
  Zap, Brain, Globe, GitBranch, Terminal, Upload, Bot, Timer, Database,
  Play, Plus, Save, RotateCcw, Clock, Lock, User, Eye, EyeOff, LogIn,
  UserPlus, LogOut, Shield, ChevronRight, Activity, Workflow, Key,
  Settings, BarChart2, AlertTriangle, CheckCircle, Circle, Minus,
  RefreshCw, Plug, Wifi, WifiOff, ChevronDown, Copy, Trash2, X,
  Twitter, Mail, HardDrive, Calendar, Slack, MessageSquare, Send,
  FileSpreadsheet, LayoutGrid, ServerCrash, RotateCw, Download, History,
  Folder, FolderOpen, FilePlus, Pencil, Check, Users, Sun, Moon
} from "lucide-react";

function AppLogo({ id, size = 13 }) {
  const base = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    vectorEffect: "non-scaling-stroke",
  };
  const solid = { fill: "currentColor", stroke: "none" };
  const glyphs = {
    twitter: <><path {...base} d="M5 5l14 14M19 5L5 19"/><path {...base} d="M8 5h3.2l9 14H17l-9-14z"/></>,
    instagram: <><rect {...base} x="5" y="5" width="14" height="14" rx="4"/><circle {...base} cx="12" cy="12" r="3.2"/><circle {...solid} cx="16.4" cy="7.7" r="1"/></>,
    facebook: <><circle {...base} cx="12" cy="12" r="8"/><path {...base} d="M13.5 8h-1.8A1.7 1.7 0 0 0 10 9.7v1.8H8.5v2H10V19h2.3v-5.5h1.7l.5-2h-2.2V9.7c0-.2.1-.2.2-.2h1.5V8z"/></>,
    telegram: <path {...base} d="M20 5L4 11.8l5.8 2.1L16 8.7l-4.8 6.7V19l3.1-3.1 3.7 2.7L20 5z"/>,
    tiktok: <><path {...base} d="M13.4 4v10.2a3.6 3.6 0 1 1-3.6-3.6"/><path {...base} d="M13.4 6.4c1.1 2 2.8 3.2 5 3.4"/></>,
    gmail: <><rect {...base} x="4" y="6.5" width="16" height="11" rx="2"/><path {...base} d="M5.5 8l6.5 5.2L18.5 8"/><path {...base} d="M5.5 17V9.2M18.5 17V9.2"/></>,
    google_drive: <><path {...base} d="M9.4 4h5.2l5.1 8.8-2.7 4.7L11.9 8.7 7 17.5H4.3L9.4 4z"/><path {...base} d="M7 17.5h10"/></>,
    google_calendar: <><rect {...base} x="5" y="5.5" width="14" height="13" rx="2"/><path {...base} d="M5 9h14M8 4v3M16 4v3"/><path {...base} d="M10 13h4M10 16h2"/></>,
    google_sheets: <><path {...base} d="M7 4h7l3 3v13H7z"/><path {...base} d="M14 4v4h3M9 11h6M9 14h6M9 17h6M11 11v6"/></>,
    slack: <path {...base} d="M8.2 4.8v5.5M8.2 13.7v5.5M4.8 8.2h5.5M13.7 8.2h5.5M15.8 4.8v5.5M4.8 15.8h5.5M13.7 15.8h5.5M15.8 13.7v5.5"/>,
    discord: <><path {...base} d="M7.2 8.2c3-1 6.6-1 9.6 0l1.2 7.8c-1.9 1.4-3.6 2-5.2 2.2l-.8-1.4-.8 1.4c-1.6-.2-3.3-.8-5.2-2.2l1.2-7.8z"/><circle {...solid} cx="9.8" cy="12.8" r="1"/><circle {...solid} cx="14.2" cy="12.8" r="1"/></>,
    notion: <><rect {...base} x="5" y="5" width="14" height="14" rx="2"/><path {...base} d="M8 9h2.2l3.8 6.1V9H16M8 15h2"/></>,
    airtable: <><path {...base} d="M12 4.8l7 3.1-7 3.1-7-3.1 7-3.1z"/><path {...base} d="M5 10.8l7 3.1v5.3l-7-3.1v-5.3zM19 10.8l-7 3.1"/></>,
    http: <><circle {...base} cx="12" cy="12" r="7"/><path {...base} d="M5 12h14M12 5c2 2.1 3 4.4 3 7s-1 4.9-3 7M12 5c-2 2.1-3 4.4-3 7s1 4.9 3 7"/></>,
    ai: <><path {...base} d="M12 4.5v4M12 15.5v4M4.5 12h4M15.5 12h4"/><circle {...base} cx="12" cy="12" r="3.6"/><circle {...solid} cx="12" cy="12" r="1.1"/><path {...base} d="M7.2 7.2l2.8 2.8M14 14l2.8 2.8M16.8 7.2L14 10M10 14l-2.8 2.8"/></>,
    claude: <><path {...base} d="M12 4.2l1.9 5.1 5.4-1.3-3.2 4.5 4.3 3.4-5.5.3-.9 5.4-3-4.6-5 2.4 1.8-5.2-4.6-2.9 5.5-1 3.3-6.1z"/><circle {...solid} cx="12" cy="12" r="1.15"/></>,
    trigger: <path {...base} d="M13 3L5.8 13h5.3L10 21l8.2-11h-5.5L13 3z"/>,
    condition: <><path {...base} d="M5 12h5M14 12h5M10 12l2-3 2 3-2 3-2-3z"/><path {...base} d="M16.5 8.5l2-2M16.5 15.5l2 2"/></>,
    python: <><path {...base} d="M8 4h6a3 3 0 0 1 3 3v3H9a3 3 0 0 0-3 3v1"/><path {...base} d="M16 20h-6a3 3 0 0 1-3-3v-3h8a3 3 0 0 0 3-3v-1"/><circle {...solid} cx="10" cy="7" r=".8"/><circle {...solid} cx="14" cy="17" r=".8"/></>,
    delay: <><circle {...base} cx="12" cy="13" r="6"/><path {...base} d="M9 3h6M12 7v6l3 2"/></>,
    sqlite: <><ellipse {...base} cx="12" cy="6" rx="6.5" ry="2.6"/><path {...base} d="M5.5 6v9.5c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5V6"/><path {...base} d="M5.5 10.7c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5"/></>,
    content_bot: <><rect {...base} x="5" y="8" width="14" height="10" rx="3"/><path {...base} d="M9 8V5h6v3M9.2 13h.1M14.7 13h.1M10 16h4"/></>,
    debug: <><circle {...base} cx="12" cy="12" r="5.5"/><path {...base} d="M12 6.5V4M8.2 8.2l-1.8-1.8M15.8 8.2l1.8-1.8M6.5 12H4M17.5 12H20M8.2 15.8l-1.8 1.8M15.8 15.8l1.8 1.8"/><circle {...solid} cx="12" cy="12" r="1.4"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{display:"block",filter:"drop-shadow(0 0 5px currentColor)"}}>
      {glyphs[id] || glyphs.http}
    </svg>
  );
}

// ─── Connector catalog ────────────────────────────────────────────────────────
const CONNECTORS = {
  twitter:        { name:"X (Twitter)",    color:"#1DA1F2", icon:<AppLogo id="twitter" size={13}/>, auth:"api_key",  cat:"social",       actions:["Post Tweet","Post Thread","Get Metrics","Delete Tweet"] },
  instagram:      { name:"Instagram",      color:"#E1306C", icon:<AppLogo id="instagram" size={13}/>, auth:"both",     cat:"social",       actions:["Post Photo","Post Reel","Reply Comment","Get Insights","Get Profile"] },
  facebook:       { name:"Facebook Pages", color:"#1877F2", icon:<AppLogo id="facebook" size={13}/>, auth:"api_key",  cat:"social",       actions:["Post to Page","Post Photo to Page","Reply to Comment","Hide Comment","Reply to Inbox Message"] },
  tiktok:         { name:"TikTok",         color:"#69C9D0", icon:<AppLogo id="tiktok" size={13}/>, auth:"oauth2",   cat:"social",       actions:["Post Video","Get User Info"] },
  gmail:          { name:"Gmail",          color:"#EA4335", icon:<AppLogo id="gmail" size={13}/>, auth:"oauth2",   cat:"google",       actions:["Send Email","Search Emails","Get Message"] },
  google_drive:   { name:"Google Drive",   color:"#4285F4", icon:<AppLogo id="google_drive" size={13}/>, auth:"oauth2",  cat:"google",       actions:["List Files","Create Document","Upload File"] },
  google_calendar:{ name:"Google Calendar",color:"#4285F4", icon:<AppLogo id="google_calendar" size={13}/>, auth:"oauth2",  cat:"google",       actions:["Create Event","List Events"] },
  google_sheets:  { name:"Google Sheets",  color:"#34A853", icon:<AppLogo id="google_sheets" size={13}/>, auth:"oauth2", cat:"google", actions:["Read Range","Append Row","Write Range","Create Sheet"] },
  slack:          { name:"Slack",          color:"#4A154B", icon:<AppLogo id="slack" size={13}/>, auth:"both",     cat:"messaging",    actions:["Send Message","Send Rich Message","List Channels"] },
  discord:        { name:"Discord",        color:"#5865F2", icon:<AppLogo id="discord" size={13}/>, auth:"api_key", cat:"messaging", actions:["Send Message","Send Embed","Send via Webhook"] },
  telegram:       { name:"Telegram",       color:"#26A5E4", icon:<AppLogo id="telegram" size={13}/>, auth:"api_key",  cat:"messaging",    actions:["Send Message","Send Photo","Send Document"] },
  notion:         { name:"Notion",         color:"#FFFFFF", icon:<AppLogo id="notion" size={13}/>, auth:"api_key", cat:"productivity", actions:["Create Page","Query Database","Append Block","Get Page"] },
  airtable:       { name:"Airtable",       color:"#18BFFF", icon:<AppLogo id="airtable" size={13}/>, auth:"api_key",  cat:"productivity", actions:["List Records","Create Record","Update Record","Delete Record","Search Records"] },
  http:           { name:"HTTP Request",   color:"#FF0099", icon:<AppLogo id="http" size={13}/>, auth:"api_key",  cat:"http",         actions:["GET","POST","PUT","DELETE"] },
  ai_openai:      { name:"OpenAI / ChatGPT", color:"#10A37F", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"gpt-4o-mini", actions:["Chat","Generate Text","Generate Image"] },
  ai_claude:      { name:"Claude",         color:"#9B4DFF", icon:<AppLogo id="claude" size={13}/>, auth:"api_key", cat:"ai", default_model:"claude-sonnet-4-20250514", actions:["Chat","Generate Text"] },
  ai_gemini:      { name:"Gemini",         color:"#4285F4", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"gemini-2.0-flash", actions:["Chat","Generate Text"] },
  ai_grok:        { name:"Grok",           color:"#A6E3FF", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"grok-3-mini", actions:["Chat","Generate Text"] },
  ai_deepseek:    { name:"DeepSeek",       color:"#5B8CFF", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"deepseek-chat", actions:["Chat","Generate Text"] },
  ai_kimi:        { name:"Kimi",           color:"#00D4AA", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"moonshot-v1-8k", actions:["Chat","Generate Text"] },
  ai_openrouter:  { name:"OpenRouter",     color:"#FFB800", icon:<AppLogo id="ai" size={13}/>, auth:"api_key", cat:"ai", default_model:"openai/gpt-4o-mini", actions:["Chat","Generate Text"] },
  ai_custom:      { name:"IA compatible",  color:"#FF7744", icon:<AppLogo id="http" size={13}/>, auth:"api_key", cat:"ai", default_model:"custom-model", actions:["Chat","Generate Text","Generate Image"] },
};

const AI_PROVIDER_IDS = ["ai_openai","ai_claude","ai_gemini","ai_grok","ai_deepseek","ai_kimi","ai_openrouter","ai_custom"];
const defaultAiModel = (providerId, image = false) => {
  if (image && providerId === "ai_openai") return "gpt-image-1";
  return CONNECTORS[providerId]?.default_model || CONNECTORS.ai_openai.default_model;
};
const credentialNameList = (status, targetId) =>
  Array.isArray(status?.[targetId]) ? status[targetId] : [];
const credentialTargetHasCred = (status, targetId) =>
  credentialNameList(status, targetId).length > 0;
const credentialExists = (status, targetId, name = "default") =>
  credentialNameList(status, targetId).includes(name || "default");
const credentialStatusLabel = (targetId, hasCred) => {
  if (AI_PROVIDER_IDS.includes(targetId)) return hasCred ? "Habilitada" : "Falta API key";
  return hasCred ? "Conectado" : "Sin credencial";
};
const credentialStatusStyle = (targetId, hasCred) => {
  if (hasCred) return { color:"#00FF88", background:"rgba(0,255,136,.08)", border:"rgba(0,255,136,.22)" };
  if (AI_PROVIDER_IDS.includes(targetId)) return { color:"#FFB800", background:"rgba(255,184,0,.08)", border:"rgba(255,184,0,.18)" };
  return { color:"#555580", background:"rgba(255,255,255,.035)", border:"rgba(255,255,255,.07)" };
};

const CONNECTOR_CATS = {
  social:       { label:"Social",       color:"#FF5500" },
  google:       { label:"Google",       color:"#4285F4" },
  messaging:    { label:"Messaging",    color:"#9B4DFF" },
  productivity: { label:"Productivity", color:"#00D4AA" },
  http:         { label:"HTTP",         color:"#FF0099" },
  ai:           { label:"IA / Modelos", color:"#9B4DFF" },
};

// ─── Action params — what each action needs as input ──────────────────────────
const CREDENTIAL_GUIDES = {
  twitter: {
    docs: "https://developer.x.com/en/portal/dashboard",
    intro: "Necesitas una app en X Developer Portal. Segun el plan de API, algunas acciones pueden requerir permisos de escritura.",
    steps: [
      "Entra al X Developer Portal y crea un Project/App.",
      "Abre Keys and tokens dentro de la app.",
      "Copia Bearer Token, API Key y API Secret.",
      "Si vas a publicar tweets, activa permisos Read and write en User authentication settings.",
      "Guarda la credencial con el mismo nombre que usaras en el nodo.",
    ],
    note: "X limita mucho su API gratuita; si falla aunque el token sea correcto, revisa plan y permisos.",
  },
  instagram: {
    docs: "https://developers.facebook.com/docs/instagram-api/",
    callback: true,
    serverEnv: ["INSTAGRAM_APP_ID", "INSTAGRAM_APP_SECRET"],
    intro: "Instagram requiere una app de Meta y normalmente una cuenta Business o Creator conectada a una pagina de Facebook.",
    steps: [
      "Crea una app en Meta for Developers.",
      "Agrega Instagram API o Instagram Graph API segun el caso.",
      "Configura la Callback URL mostrada abajo.",
      "Copia App ID y App Secret al .env del servidor.",
      "Reinicia FlowCraft y usa el boton Conectar con Instagram.",
      "Despues de conectar, verifica que tengas Business Account ID.",
    ],
    note: "Es de las integraciones mas delicadas: permisos, tipo de cuenta y modo live/dev importan.",
  },
  tiktok: {
    docs: "https://developers.tiktok.com/",
    callback: true,
    serverEnv: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"],
    intro: "TikTok usa OAuth. Primero debes crear una app y pedir los permisos que usara el flujo.",
    steps: [
      "Entra a TikTok for Developers y crea una app.",
      "Configura Login Kit o Content Posting API si vas a publicar.",
      "Agrega la Callback URL mostrada abajo.",
      "Copia Client Key y Client Secret al .env del servidor.",
      "Reinicia FlowCraft y conecta la cuenta desde este panel.",
    ],
    note: "Publicar videos puede requerir aprobacion de permisos en TikTok.",
  },
  gmail: {
    docs: "https://console.cloud.google.com/apis/credentials",
    callback: true,
    serverEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    intro: "Gmail usa OAuth de Google Cloud. La misma app puede servir para Drive, Calendar y Sheets.",
    steps: [
      "Crea o abre un proyecto en Google Cloud Console.",
      "Activa Gmail API en APIs and Services.",
      "Configura OAuth consent screen.",
      "Crea un OAuth Client ID de tipo Web application.",
      "Agrega la Callback URL mostrada abajo.",
      "Copia Client ID y Client Secret al .env del servidor y reinicia FlowCraft.",
    ],
    note: "Si el proyecto esta en Testing, agrega tu correo como test user.",
  },
  google_drive: {
    docs: "https://console.cloud.google.com/apis/credentials",
    callback: true,
    serverEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    intro: "Google Drive comparte credenciales OAuth con Gmail, Calendar y Sheets.",
    steps: [
      "En Google Cloud, activa Google Drive API.",
      "Configura OAuth consent screen.",
      "Crea un OAuth Client ID tipo Web application.",
      "Agrega la Callback URL mostrada abajo.",
      "Copia Client ID y Client Secret al .env del servidor.",
      "Reinicia FlowCraft y conecta Google Drive.",
    ],
    note: "Usa el mismo proyecto OAuth de Google si tambien conectaras Gmail, Calendar o Sheets.",
  },
  google_calendar: {
    docs: "https://console.cloud.google.com/apis/credentials",
    callback: true,
    serverEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    intro: "Calendar usa OAuth de Google Cloud y puede reutilizar el mismo Client ID de Google.",
    steps: [
      "Activa Google Calendar API en Google Cloud.",
      "Configura OAuth consent screen.",
      "Crea o reutiliza un OAuth Client ID Web application.",
      "Agrega la Callback URL mostrada abajo.",
      "Guarda Client ID y Client Secret en el .env del servidor.",
      "Reinicia FlowCraft y conecta Calendar.",
    ],
  },
  google_sheets: {
    docs: "https://console.cloud.google.com/apis/credentials",
    callback: true,
    serverEnv: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
    intro: "Sheets usa OAuth de Google Cloud. Tambien puede reutilizar la app OAuth de Gmail/Drive.",
    steps: [
      "Activa Google Sheets API en Google Cloud.",
      "Configura OAuth consent screen.",
      "Crea o reutiliza un OAuth Client ID Web application.",
      "Agrega la Callback URL mostrada abajo.",
      "Copia Client ID y Client Secret al .env del servidor.",
      "Reinicia FlowCraft y conecta Sheets.",
    ],
  },
  slack: {
    docs: "https://api.slack.com/apps",
    callback: true,
    serverEnv: ["SLACK_CLIENT_ID", "SLACK_CLIENT_SECRET"],
    intro: "Puedes usar Bot Token para mensajes internos o Webhook URL para enviar a un canal fijo.",
    steps: [
      "Crea una app en Slack API Apps.",
      "En OAuth and Permissions agrega scopes como chat:write y channels:read si los necesitas.",
      "Instala la app en tu workspace y copia el Bot User OAuth Token xoxb-...",
      "Para webhook, activa Incoming Webhooks y copia la URL del canal.",
      "Si usas OAuth, configura la Callback URL mostrada abajo y guarda Client ID/Secret en el servidor.",
    ],
    note: "Para empezar rapido, Bot Token o Incoming Webhook suele ser mas simple que OAuth completo.",
  },
  discord: {
    docs: "https://discord.com/developers/applications",
    intro: "Discord puede trabajar con Bot Token o con Webhook URL de un canal.",
    steps: [
      "Entra a Discord Developer Portal y crea una Application.",
      "Abre Bot, crea el bot y copia su token.",
      "Invita el bot a tu servidor con permisos para enviar mensajes.",
      "Para Webhook URL, abre el canal en Discord, Integrations, Webhooks, New Webhook.",
      "Guarda el token o webhook en FlowCraft.",
    ],
    note: "Para pruebas rapidas, Webhook URL es lo mas sencillo.",
  },
  telegram: {
    docs: "https://core.telegram.org/bots/tutorial",
    intro: "Telegram es el mejor primer conector: no requiere portal developer ni OAuth.",
    steps: [
      "Abre Telegram y busca @BotFather.",
      "Envia /newbot y sigue las instrucciones.",
      "Copia el Bot Token que entrega BotFather.",
      "Escribe un mensaje a tu bot o agregalo a un grupo.",
      "Para obtener chat_id, puedes usar getUpdates o un bot auxiliar como @userinfobot.",
      "Pega Bot Token y Default Chat ID aqui, luego Probar y Guardar.",
    ],
    note: "Si es un grupo, el chat_id normalmente empieza con -100.",
  },
  notion: {
    docs: "https://developers.notion.com/guides/get-started/internal-integrations",
    intro: "Notion usa una integracion interna y requiere compartir paginas o bases con esa integracion.",
    steps: [
      "Crea una integracion en Notion Developers.",
      "Copia el Internal Integration Token.",
      "Abre la pagina o base de datos en Notion.",
      "Usa Share y agrega tu integracion a esa pagina/base.",
      "Pega el token en FlowCraft y guarda.",
    ],
    note: "Si FlowCraft no ve una base, casi siempre falta compartirla con la integracion.",
  },
  airtable: {
    docs: "https://airtable.com/create/tokens",
    intro: "Airtable usa Personal Access Tokens y permisos por base.",
    steps: [
      "Entra a Airtable y abre Create token.",
      "Crea un Personal Access Token.",
      "Agrega scopes como data.records:read y data.records:write segun tus flujos.",
      "Selecciona la base a la que tendra acceso.",
      "Copia el token pat... y el Base ID app... desde la API docs de la base.",
      "Pega ambos en FlowCraft y guarda.",
    ],
  },
  http: {
    docs: "",
    intro: "Usa este conector para APIs genericas. La credencial puede guardar URL base y un header de autorizacion.",
    steps: [
      "Busca en la documentacion del servicio su API token o bearer token.",
      "Pega la Base URL, por ejemplo https://api.example.com.",
      "En Auth Header usa el formato que pida el servicio.",
      "Ejemplo comun: Authorization: Bearer TU_TOKEN.",
      "En el nodo HTTP define endpoint, metodo y body.",
    ],
    note: "Evita pegar tokens en nodos individuales; guardalos aqui como credencial.",
  },
  ai_openai: {
    docs: "https://platform.openai.com/api-keys",
    intro: "OpenAI / ChatGPT funciona con API Key. Tambien sirve para generar imagenes si tu cuenta tiene acceso al modelo elegido.",
    steps: [
      "Entra a OpenAI Platform y abre API keys.",
      "Crea una nueva secret key.",
      "Pegala en API Key y guarda la credencial como default o con un nombre propio.",
      "En tus nodos elige OpenAI / ChatGPT, la credencial guardada y el modelo.",
      "Para imagenes usa Image Gen con un modelo de imagen compatible.",
    ],
    note: "No uses la clave de ChatGPT personal; necesitas API key de platform.openai.com.",
  },
  ai_claude: {
    docs: "https://console.anthropic.com/settings/keys",
    intro: "Claude usa una API Key de Anthropic Console para Ideas Bot, Copywriter y nodos de texto.",
    steps: [
      "Entra a Anthropic Console.",
      "Abre API Keys y crea una nueva clave.",
      "Pegala aqui como API Key.",
      "Guarda la credencial con nombre default o produccion.",
      "En el nodo selecciona Claude y el modelo que quieras usar.",
    ],
  },
  ai_gemini: {
    docs: "https://aistudio.google.com/app/apikey",
    intro: "Gemini usa una API Key de Google AI Studio.",
    steps: [
      "Entra a Google AI Studio.",
      "Abre Get API key y crea una clave.",
      "Pega la clave aqui.",
      "Guarda la credencial.",
      "En el nodo selecciona Gemini y un modelo como gemini-2.0-flash.",
    ],
  },
  ai_grok: {
    docs: "https://console.x.ai/",
    intro: "Grok usa una API Key de xAI y se consume con formato compatible con OpenAI.",
    steps: [
      "Entra a xAI Console.",
      "Crea una API Key.",
      "Pegala aqui.",
      "Guarda la credencial.",
      "En el nodo selecciona Grok y el modelo disponible en tu cuenta.",
    ],
  },
  ai_deepseek: {
    docs: "https://platform.deepseek.com/api_keys",
    intro: "DeepSeek usa API Key y endpoint compatible con OpenAI para generacion de texto.",
    steps: [
      "Entra a DeepSeek Platform.",
      "Crea una API Key.",
      "Pegala aqui y guarda.",
      "Selecciona DeepSeek en el nodo.",
      "Usa deepseek-chat o el modelo que tengas disponible.",
    ],
  },
  ai_kimi: {
    docs: "https://platform.moonshot.ai/console/api-keys",
    intro: "Kimi/Moonshot usa API Key y endpoint compatible con OpenAI.",
    steps: [
      "Entra a Moonshot AI Platform.",
      "Crea una API Key.",
      "Pegala aqui.",
      "Guarda la credencial.",
      "Selecciona Kimi en el nodo y el modelo moonshot que prefieras.",
    ],
  },
  ai_openrouter: {
    docs: "https://openrouter.ai/settings/keys",
    intro: "OpenRouter permite usar muchos modelos con una sola API Key.",
    steps: [
      "Entra a OpenRouter y abre Settings, Keys.",
      "Crea una API Key.",
      "Pegala aqui.",
      "Guarda la credencial.",
      "En el nodo escribe el modelo con formato proveedor/modelo, por ejemplo openai/gpt-4o-mini.",
    ],
    note: "Es buena opcion para probar varios modelos sin crear una credencial por cada empresa.",
  },
  ai_custom: {
    docs: "",
    intro: "Usa esta opcion para cualquier API compatible con OpenAI Chat Completions.",
    steps: [
      "Obtén la API Key del proveedor.",
      "Copia la Base URL compatible con OpenAI, por ejemplo https://api.proveedor.com/v1.",
      "Pega API Key y Base URL aqui.",
      "Guarda la credencial.",
      "En el nodo escribe el modelo exacto que pida el proveedor.",
    ],
    note: "Ideal para proveedores nuevos o servidores propios compatibles con /chat/completions.",
  },
};

const ACTION_PARAMS = {
  twitter: {
    "Post Tweet":  [{ k:"text",     l:"Tweet text",           t:"textarea", ph:"What's happening? (max 280 chars)", max:280 }],
    "Post Thread": [{ k:"tweets",   l:"Tweets (one per line)",t:"textarea", ph:"Tweet 1\nTweet 2\nTweet 3" }],
    "Get Metrics": [{ k:"tweet_id", l:"Tweet ID",             t:"text",     ph:"1234567890" }],
    "Delete Tweet":[{ k:"tweet_id", l:"Tweet ID",             t:"text",     ph:"1234567890" }],
  },
  instagram: {
    "Post Photo":   [{ k:"image_url",l:"Image URL",  t:"text",     ph:"https://..." },
                     { k:"caption",  l:"Caption",    t:"textarea", ph:"Your caption..." },
                     { k:"hashtags", l:"Hashtags",   t:"text",     ph:"#art #design", req:false }],
    "Post Reel":    [{ k:"video_url",l:"Video URL",  t:"text",     ph:"https://..." },
                     { k:"caption",  l:"Caption",    t:"textarea", ph:"Your caption..." }],
    "Reply Comment":[{ k:"comment_id",l:"Comment ID",t:"text",     ph:"17854360" },
                     { k:"message",  l:"Reply text", t:"textarea", ph:"{{text}}" }],
    "Get Insights": [{ k:"media_id", l:"Media ID",   t:"text",     ph:"17854360" }],
    "Get Profile":  [],
  },
  facebook: {
    "Post to Page":          [{ k:"message",    l:"Message",      t:"textarea", ph:"{{text}}" }],
    "Post Photo to Page":    [{ k:"image_url",  l:"Image URL",    t:"text",     ph:"https://..." },
                              { k:"message",    l:"Caption",      t:"textarea", ph:"{{text}}", req:false }],
    "Reply to Comment":      [{ k:"comment_id", l:"Comment ID",   t:"text",     ph:"123456789" },
                              { k:"message",    l:"Reply text",   t:"textarea", ph:"{{text}}" }],
    "Hide Comment":          [{ k:"comment_id", l:"Comment ID",   t:"text",     ph:"123456789" }],
    "Reply to Inbox Message":[{ k:"recipient_id",l:"Recipient PSID",t:"text",   ph:"123456789" },
                              { k:"message",    l:"Message",      t:"textarea", ph:"{{text}}" }],
  },
  tiktok: {
    "Post Video":    [{ k:"video_path",l:"Video file path",t:"text", ph:"/path/to/video.mp4" },
                      { k:"caption",   l:"Caption",       t:"textarea", ph:"Your caption..." }],
    "Get User Info": [],
  },
  gmail: {
    "Send Email":    [{ k:"to",     l:"To",      t:"text",     ph:"name@example.com" },
                      { k:"subject",l:"Subject", t:"text",     ph:"Your subject" },
                      { k:"body",   l:"Body",    t:"textarea", ph:"Email body..." }],
    "Search Emails": [{ k:"query",  l:"Search query", t:"text", ph:"from:user@example.com" }],
    "Get Message":   [{ k:"message_id",l:"Message ID", t:"text", ph:"18a3f..." }],
  },
  google_drive: {
    "List Files":      [{ k:"query",l:"Search query",t:"text",ph:"name contains 'report'",req:false }],
    "Create Document": [{ k:"title",l:"Document title",t:"text",ph:"My Doc" }],
    "Upload File":     [{ k:"url",  l:"File URL", t:"text",ph:"https://..." },
                        { k:"name", l:"File name",t:"text",ph:"file.pdf" }],
  },
  google_calendar: {
    "Create Event":  [{ k:"title",l:"Title",       t:"text",     ph:"Team meeting" },
                      { k:"start",l:"Start (ISO)", t:"text",     ph:"2025-06-01T10:00:00" },
                      { k:"end",  l:"End (ISO)",   t:"text",     ph:"2025-06-01T11:00:00" },
                      { k:"description",l:"Description",t:"textarea",ph:"",req:false }],
    "List Events":   [{ k:"days",l:"Days ahead",t:"number",ph:"7" }],
  },
  google_sheets: {
    "Read Range":   [{ k:"spreadsheet_id",l:"Spreadsheet ID",t:"text",ph:"1BxiM..." },
                     { k:"range",         l:"Range",          t:"text",ph:"Sheet1!A1:D10" }],
    "Append Row":   [{ k:"spreadsheet_id",l:"Spreadsheet ID",t:"text",ph:"1BxiM..." },
                     { k:"sheet",         l:"Sheet name",     t:"text",ph:"Sheet1" },
                     { k:"values",        l:"Values (CSV)",   t:"text",ph:"Name,Email,Date" }],
    "Write Range":  [{ k:"spreadsheet_id",l:"Spreadsheet ID",t:"text",ph:"1BxiM..." },
                     { k:"range",         l:"Range",          t:"text",ph:"Sheet1!A1" },
                     { k:"values",        l:"Values (JSON 2D)",t:"textarea",ph:'[["A","B"],["1","2"]]' }],
    "Create Sheet": [{ k:"title",l:"Title",t:"text",ph:"My Spreadsheet" }],
  },
  slack: {
    "Send Message":      [{ k:"channel",l:"Channel",t:"text",ph:"#general or @user" },
                          { k:"text",   l:"Message",t:"textarea",ph:"Hello team!" }],
    "Send Rich Message": [{ k:"channel",l:"Channel",t:"text",ph:"#general" },
                          { k:"blocks", l:"Blocks JSON",t:"textarea",ph:'[{"type":"section","text":{"type":"mrkdwn","text":"Hello"}}]' }],
    "List Channels":     [],
  },
  discord: {
    "Send Message":     [{ k:"channel_id",l:"Channel ID",t:"text",ph:"123456789" },
                         { k:"content",   l:"Message",  t:"textarea",ph:"Hello!" }],
    "Send Embed":       [{ k:"channel_id",l:"Channel ID",t:"text",ph:"123456789" },
                         { k:"title",     l:"Title",    t:"text",ph:"Embed title" },
                         { k:"description",l:"Description",t:"textarea",ph:"Embed content" }],
    "Send via Webhook": [{ k:"content",l:"Message",t:"textarea",ph:"Hello!" }],
  },
  telegram: {
    "Send Message":  [{ k:"text",      l:"Message (Markdown ok)", t:"textarea",ph:"*Hello!*" },
                      { k:"chat_id",   l:"Chat ID (overrides default)",t:"text",ph:"",req:false }],
    "Send Photo":    [{ k:"photo_url", l:"Photo URL",  t:"text",ph:"https://..." },
                      { k:"caption",   l:"Caption",    t:"text",ph:"",req:false }],
    "Send Document": [{ k:"document_url",l:"File URL", t:"text",ph:"https://..." }],
  },
  notion: {
    "Create Page":      [{ k:"database_id",l:"Database ID",t:"text",ph:"abc123" },
                          { k:"title",      l:"Title",      t:"text",ph:"Page title" },
                          { k:"content",    l:"Content",    t:"textarea",ph:"Page content...",req:false }],
    "Query Database":   [{ k:"database_id",l:"Database ID",t:"text",ph:"abc123" },
                          { k:"limit",      l:"Limit",      t:"number",ph:"10" }],
    "Append Block":     [{ k:"page_id",l:"Page ID",t:"text",ph:"abc123" },
                          { k:"text",   l:"Text",   t:"textarea",ph:"Content to append" }],
    "Get Page":         [{ k:"page_id",l:"Page ID",t:"text",ph:"abc123" }],
  },
  airtable: {
    "List Records":   [{ k:"table",l:"Table name",t:"text",ph:"Tasks" },
                       { k:"filter",l:"Filter formula",t:"text",ph:'{Status}="Active"',req:false }],
    "Create Record":  [{ k:"table", l:"Table name",t:"text",ph:"Tasks" },
                       { k:"fields",l:"Fields (JSON)",t:"textarea",ph:'{"Name":"New task","Status":"Active"}' }],
    "Update Record":  [{ k:"table",    l:"Table name", t:"text",ph:"Tasks" },
                       { k:"record_id",l:"Record ID",  t:"text",ph:"recXXXXXX" },
                       { k:"fields",   l:"Fields (JSON)",t:"textarea",ph:'{"Status":"Done"}' }],
    "Delete Record":  [{ k:"table",    l:"Table name",t:"text",ph:"Tasks" },
                       { k:"record_id",l:"Record ID", t:"text",ph:"recXXXXXX" }],
    "Search Records": [{ k:"table",l:"Table name",t:"text",ph:"Tasks" },
                       { k:"field",l:"Field name",t:"text",ph:"Name" },
                       { k:"value",l:"Value",     t:"text",ph:"My task" }],
  },
  http: {
    "GET":    [{ k:"url",    l:"URL",         t:"text",     ph:"https://api.example.com/data" },
               { k:"params", l:"Query params (JSON)",t:"textarea",ph:'{"key":"value"}',req:false }],
    "POST":   [{ k:"url",    l:"URL",         t:"text",     ph:"https://api.example.com/data" },
               { k:"body",   l:"Body (JSON)", t:"textarea", ph:'{"key":"value"}' }],
    "PUT":    [{ k:"url",    l:"URL",         t:"text",     ph:"https://api.example.com/data" },
               { k:"body",   l:"Body (JSON)", t:"textarea", ph:'{"key":"value"}' }],
    "DELETE": [{ k:"url",    l:"URL",         t:"text",     ph:"https://api.example.com/data" }],
  },
};

// ─── Node types ───────────────────────────────────────────────────────────────
const NODE_TYPES = {
  trigger:   { label:"Trigger",    color:"#FF5500", subtypes:["Schedule","Webhook","Manual"],                      inputs:[],     outputs:["out"] },
  ai:        { label:"AI / Modelos",color:"#9B4DFF", subtypes:["Generate Ideas","Write Copy","Generate Image"],    inputs:["in"], outputs:["out"] },
  connector: { label:"Connector",  color:"#00D4AA", subtypes:["Action"],                                           inputs:["in"], outputs:["ok","err"] },
  condition: { label:"Condition",  color:"#FFB800", subtypes:["If / Else","Switch"],                               inputs:["in"], outputs:["true","false"] },
  code:      { label:"Python",     color:"#00FF88", subtypes:["Run Script","Transform"],                           inputs:["in"], outputs:["out"] },
  http:      { label:"HTTP",       color:"#FF0099", subtypes:["GET","POST","PUT"],                                 inputs:["in"], outputs:["ok","err"] },
  delay:     { label:"Delay",      color:"#7090FF", subtypes:["Wait","Throttle"],                                  inputs:["in"], outputs:["out"] },
  storage:   { label:"Storage",    color:"#40D0A0", subtypes:["SQLite Read","SQLite Write"],                       inputs:["in"], outputs:["out"] },
  content_bot:{ label:"Content Bot",color:"#FF5500",subtypes:["Ideas Bot","Copywriter","Image Gen","Analytics"],   inputs:["in"], outputs:["out"] },
  debug:      { label:"Debug",      color:"#00FFCC",subtypes:["Print","Inspect"],                                  inputs:["in"], outputs:["out"] },
};

const NODE_ICON = (type, cfg) => {
  if (type === "connector" && cfg?.connector_id) {
    return CONNECTORS[cfg.connector_id]?.icon || <Plug size={12}/>;
  }
  const logoMap = {
    trigger:"trigger", ai:"claude", connector:"http", condition:"condition", code:"python",
    http:"http", delay:"delay", storage:"sqlite", content_bot:"content_bot", debug:"debug",
  };
  return <AppLogo id={logoMap[type] || "http"} size={13}/>;
  const map = {
    trigger:"⚡", ai:"🧠", connector:"🔌", condition:"⑂", code:"⌨",
    http:"⇄", delay:"⏱", storage:"⛁", content_bot:"⚙",
  };
  return <span style={{fontSize:11}}>{map[type]||"?"}</span>;
};

const NODE_W = 260;
const getNodeH = (type) => {
  const outs = NODE_TYPES[type]?.outputs?.length || 1;
  return Math.max(104, 72 + outs * 24);
};

const getHandlePos = (node, handle, isOut) => {
  const def = NODE_TYPES[node.type] || NODE_TYPES.connector;
  const arr = isOut ? def.outputs : def.inputs;
  const idx = arr.indexOf(handle), count = arr.length, h = getNodeH(node.type);
  return { x: isOut ? node.x + NODE_W : node.x, y: node.y + h / 2 + (idx - (count - 1) / 2) * 24 };
};

const canvasNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

function normalizeFlowNodes(rawNodes) {
  return (rawNodes || []).map((node, idx) => {
    const fallbackX = 80 + idx * 300;
    const fallbackY = 120;
    const x = canvasNumber(node.x ?? node.position?.x ?? node.pos?.x, 80 + idx * 300);
    const y = canvasNumber(node.y ?? node.position?.y ?? node.pos?.y, 120);
    const safeX = Number.isFinite(x) ? x : fallbackX;
    const safeY = Number.isFinite(y) ? y : fallbackY;
      return {
        ...node,
        x: safeX,
        y: safeY,
        position: { ...(node.position || {}), x: safeX, y: safeY },
        config: node.config || {},
      };
  });
}

const validCanvasNodes = (items) =>
  normalizeFlowNodes(items).filter(n => Number.isFinite(n.x) && Number.isFinite(n.y));

const bezier = (x1, y1, x2, y2) => {
  const cp = Math.max(Math.abs(x2 - x1) * 0.55, 60);
  return `M${x1},${y1} C${x1+cp},${y1} ${x2-cp},${y2} ${x2},${y2}`;
};

// ─── Cron helpers ─────────────────────────────────────────────────────────────
const DAYS_ES = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const DAYS_EN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function parseCron(expr) {
  const p = (expr||"* * * * *").trim().split(/\s+/);
  if (p.length < 5) return { minutes:[0], hours:[8], weekdays:[] };
  const pf = (f, max) => {
    if (f==="*") return Array.from({length:max},(_,i)=>i);
    return f.split(",").flatMap(s => {
      if (s.includes("-")) { const [a,b]=s.split("-").map(Number); return Array.from({length:b-a+1},(_,i)=>a+i); }
      if (s.includes("/")) { const [,step]=s.split("/").map(Number); return Array.from({length:Math.ceil(max/step)},(_,i)=>i*step).filter(v=>v<max); }
      return [parseInt(s)].filter(v=>!isNaN(v));
    });
  };
  return { minutes:pf(p[0],60), hours:pf(p[1],24), weekdays:pf(p[4],7) };
}
function buildCron(m, h, d) {
  const f = (a, max) => (!a||a.length>=max) ? "*" : [...a].sort((a,b)=>a-b).join(",");
  return `${f(m,60)} ${f(h,24)} * * ${f(d,7)}`;
}
function cronToHuman(expr) {
  const {hours,weekdays} = parseCron(expr);
  if (!expr||expr==="* * * * *") return "Every minute";
  const hStr = hours.length>=24 ? "every hour" : hours.map(h=>`${h%12||12}${h<12?"am":"pm"}`).join(", ");
  const dStr = !weekdays||weekdays.length>=7 ? "Every day" : weekdays.map(d=>DAYS_EN[d]).join(", ");
  return `${dStr} at ${hStr}`;
}
function getNextRuns(expr, count=5) {
  const {minutes,hours,weekdays} = parseCron(expr);
  const runs=[], d=new Date(); d.setSeconds(0); d.setMilliseconds(0); d.setMinutes(d.getMinutes()+1);
  let safety=0;
  while (runs.length<count && safety++<10080) {
    const wdOk=!weekdays||weekdays.length>=7||weekdays.includes(d.getDay());
    const hOk=!hours||hours.length>=24||hours.includes(d.getHours());
    const mOk=minutes&&minutes.includes(d.getMinutes());
    if(wdOk&&hOk&&mOk) runs.push(new Date(d));
    d.setMinutes(d.getMinutes()+1);
  }
  return runs;
}
function formatRun(date) {
  const diff=date-new Date(), mins=Math.round(diff/60000), hrs=Math.floor(mins/60), days=Math.floor(hrs/24);
  const rel=days>0?`in ${days}d ${hrs%24}h`:hrs>0?`in ${hrs}h ${mins%60}m`:`in ${mins}m`;
  return { full:date.toLocaleString("es-MX",{weekday:"short",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}), rel };
}

// ─── Default flow ─────────────────────────────────────────────────────────────
const D_NODES = [
  { id:"n1", type:"trigger",     subtype:"Schedule",    x:60,  y:180, config:{cron:"0 8 * * 1"} },
  { id:"n2", type:"ai",          subtype:"Generate Ideas", x:380, y:80,  config:{provider_id:"ai_openai", credential_name:"default", model:"gpt-4o-mini", prompt:"Genera 5 ideas utiles para publicar esta semana.", tokens:"1000"} },
  { id:"n3", type:"connector",   subtype:"Action",      x:380, y:270, config:{connector_id:"telegram", action_id:"Send Message", credential_name:"default", params:{}} },
  { id:"n4", type:"condition",   subtype:"If / Else",   x:700, y:185, config:{} },
  { id:"n5", type:"connector",   subtype:"Action",      x:1020, y:80,  config:{connector_id:"twitter", action_id:"Post Tweet", credential_name:"default", params:{}, retry:{attempts:3, delay:2000}} },
  { id:"n6", type:"connector",   subtype:"Action",      x:1020, y:270, config:{connector_id:"instagram", action_id:"Post Photo", credential_name:"default", params:{}, retry:{attempts:2, delay:5000}} },
];
const D_EDGES = [
  {id:"e1",src:"n1",sh:"out",  tgt:"n2",th:"in"  },
  {id:"e2",src:"n1",sh:"out",  tgt:"n3",th:"in"  },
  {id:"e3",src:"n2",sh:"out",  tgt:"n4",th:"in"  },
  {id:"e4",src:"n3",sh:"ok",   tgt:"n4",th:"in"  },
  {id:"e5",src:"n4",sh:"true", tgt:"n5",th:"in"  },
  {id:"e6",src:"n4",sh:"false",tgt:"n6",th:"in"  },
];

// ════════════════════════════════════════════════════════════════════
// ── API base URL — auto-detects dev vs production ────────────────────────────
const API_BASE = (() => {
  if (typeof window === "undefined") return "http://localhost:8000";
  if (window.__FLOWCRAFT_API__ !== undefined) return window.__FLOWCRAFT_API__;
  const h = window.location.hostname;
  if (h !== "localhost" && h !== "127.0.0.1") return "";  // same-origin in prod
  return "http://localhost:8000";
})();

const FLOWCRAFT_THEME_KEY = "flowcraft_theme";
const readStoredTheme = () => {
  try {
    return localStorage.getItem(FLOWCRAFT_THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
};

async function apiFetch(path, opts = {}, token = null) {
  const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const r = await fetch(`${API_BASE}${path}`, { ...opts, headers, credentials:"include" });
  if (!r.ok) {
    const err = await r.json().catch(() => ({ detail: r.statusText }));
    throw new Error(err.detail || `HTTP ${r.status}`);
  }
  return r.status === 204 ? null : r.json();
}

function jsonPreview(value, max = 520) {
  if (value === undefined) return "";
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

function isEditableTarget(target) {
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true'], [data-editable='true']"));
}

function ActionMenu({ menuId, label, icon, items, openMenu, setOpenMenu, tone = "#FF7744" }) {
  const open = openMenu === menuId;
  return (
    <div className="action-menu-wrap">
      <button
        type="button"
        className={`tb menu-btn ${open ? "open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpenMenu(openMenu === menuId ? null : menuId);
        }}
        style={open ? {borderColor:`${tone}55`,color:tone,background:`${tone}18`} : undefined}>
        {icon}
        <span>{label}</span>
        <ChevronDown size={13}/>
      </button>
      {open && (
        <div className="action-menu" role="menu" onClick={e=>e.stopPropagation()}>
          {items.map((item, idx) => item.divider ? (
            <div key={`divider-${idx}`} className="action-menu-divider"/>
          ) : (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className={`action-menu-item ${item.tone || ""}`}
              onClick={() => {
                if (item.disabled) return;
                item.onClick?.();
                setOpenMenu(null);
              }}>
              <span className="action-menu-icon" style={{color:item.color || tone}}>{item.icon}</span>
              <span className="action-menu-copy">
                <span className="action-menu-label">{item.label}</span>
                {item.hint && <span className="action-menu-hint">{item.hint}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function UserAccountMenu({ username, open, setUserMenuOpen, onChangePassword, onLogout }) {
  return (
    <div className="account-menu-wrap" onClick={e=>e.stopPropagation()}>
      <button
        type="button"
        className={`account-menu-btn ${open ? "open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={()=>setUserMenuOpen(!open)}>
        <User size={12}/>
        <span>{username}</span>
        <ChevronDown size={12}/>
      </button>
      {open&&(
        <div className="account-menu" role="menu">
          <button type="button" role="menuitem" className="account-menu-item" onClick={()=>{setUserMenuOpen(false);onChangePassword();}}>
            <span><Key size={13}/></span>
            <span>Cambiar contraseña</span>
          </button>
          <button type="button" role="menuitem" className="account-menu-item danger" onClick={()=>{setUserMenuOpen(false);onLogout();}}>
            <span><LogOut size={13}/></span>
            <span>Salir</span>
          </button>
        </div>
      )}
    </div>
  );
}

// CREDENTIALS PANEL
// ════════════════════════════════════════════════════════════════════
function CredentialsPanel({ auth, onClose, onCredentialsChanged }) {
  const [connected, setConnected]   = useState({});
  const [selected,  setSelected]    = useState(null);
  const [form,      setForm]        = useState({});
  const [credName,  setCredName]    = useState("default");
  const [saving,    setSaving]      = useState(false);
  const [saveError, setSaveError]   = useState("");
  const [testing,   setTesting]     = useState(false);
  const [testResult,setTestResult]  = useState(null);
  const [showKey,      setShowKey]      = useState({});
  const [savedCreds,     setSavedCreds]     = useState([]);
  const [serverCfg,      setServerCfg]      = useState({});
  const [serverCfgSaved, setServerCfgSaved] = useState(false);

  const sel = selected ? CONNECTORS[selected] : null;
  const isOAuth = sel?.auth === "oauth2";
  const isBoth  = sel?.auth === "both";
  const guide = selected ? CREDENTIAL_GUIDES[selected] : null;
  const usableCredentialNames = (list) =>
    (list || []).filter(c => c.name !== "server_config").map(c => c.name);

  // Load saved credentials from backend on open
  useEffect(() => {
    if (!auth?.token) return;
    apiFetch("/credentials", {}, auth.token)
      .then(list => {
        const map = {};
        (list || []).filter(c => c.name !== "server_config").forEach(c => { map[c.connector_id] = true; });
        setConnected(map);
      })
      .catch(() => {});
  }, [auth?.token]);

  // Load credential names for selected connector
  useEffect(() => {
    if (!selected || !auth?.token) {
      setSavedCreds([]);
      setServerCfgSaved(false);
      setServerCfg({});
      setCredName("default");
      return;
    }
    apiFetch(`/credentials/${selected}`, {}, auth.token)
      .then(list => {
        const names = usableCredentialNames(list);
        setSavedCreds(names);
        setCredName(names[0] || "default");
        setServerCfgSaved((list || []).some(c => c.name === "server_config"));
        setServerCfg({});
      })
      .catch(() => { setSavedCreds([]); setServerCfgSaved(false); setCredName("default"); });
  }, [selected, auth?.token]);

  const FIELD_DEFS = {
    twitter:         [{k:"bearer_token",l:"Bearer Token",ph:"AAAAAAAAAAAAAAAAAAAAAl..."},{k:"api_key",l:"Consumer Key",ph:"Claves OAuth 1.0 → Consumer Key"},{k:"api_secret",l:"Consumer Secret",ph:"Claves OAuth 1.0 → Consumer Secret"},{k:"access_token",l:"Access Token",ph:"Claves OAuth 1.0 → Access Token"},{k:"access_secret",l:"Access Token Secret",ph:"Claves OAuth 1.0 → Access Token Secret"}],
    instagram:       [{k:"access_token",l:"Access Token",ph:"EAAxxxxxxx... (token con instagram_content_publishing)"},{k:"account_id",l:"IG Business Account ID",ph:"17841400000000000"}],
    facebook:        [{k:"page_access_token",l:"Page Access Token",ph:"EAAxxxxxxx... (Graph API Explorer → Page token)"},{k:"page_id",l:"Page ID",ph:"1161213580404835"}],
    tiktok:          [{k:"access_token",l:"Access Token",ph:"OAuth token"}],
    gmail:           [{k:"access_token",l:"Access Token",ph:"OAuth token"}],
    google_drive:    [{k:"access_token",l:"Access Token",ph:"OAuth token"}],
    google_calendar: [{k:"access_token",l:"Access Token",ph:"OAuth token"}],
    google_sheets:   [{k:"access_token",l:"Access Token",ph:"OAuth token"}],
    slack:           [{k:"bot_token",l:"Bot Token",ph:"xoxb-..."},{k:"webhook_url",l:"Webhook URL (optional)",ph:"https://hooks.slack.com/..."}],
    discord:         [{k:"bot_token",l:"Bot Token",ph:"Your Discord bot token"},{k:"webhook_url",l:"Webhook URL (optional)",ph:"https://discord.com/api/webhooks/..."}],
    telegram:        [{k:"bot_token",l:"Bot Token",ph:"123456:ABC-DEF..."},{k:"chat_id",l:"Default Chat ID",ph:"-100123456789"}],
    notion:          [{k:"integration_token",l:"Integration Token",ph:"secret_..."}],
    airtable:        [{k:"api_key",l:"Personal Access Token",ph:"patXXXXXX..."},{k:"base_id",l:"Base ID",ph:"appXXXXXX"}],
    http:            [{k:"base_url",l:"Base URL",ph:"https://api.example.com"},{k:"auth_header",l:"Auth Header",ph:"Authorization: Bearer TOKEN"}],
    ai_openai:       [{k:"api_key",l:"API Key",ph:"sk-..."},{k:"model",l:"Modelo por defecto",ph:"gpt-4o-mini"}],
    ai_claude:       [{k:"api_key",l:"API Key",ph:"sk-ant-..."},{k:"model",l:"Modelo por defecto",ph:"claude-sonnet-4-20250514"}],
    ai_gemini:       [{k:"api_key",l:"API Key",ph:"AIza..."},{k:"model",l:"Modelo por defecto",ph:"gemini-2.0-flash"}],
    ai_grok:         [{k:"api_key",l:"API Key",ph:"xai-..."},{k:"model",l:"Modelo por defecto",ph:"grok-3-mini"}],
    ai_deepseek:     [{k:"api_key",l:"API Key",ph:"sk-..."},{k:"model",l:"Modelo por defecto",ph:"deepseek-chat"}],
    ai_kimi:         [{k:"api_key",l:"API Key",ph:"sk-..."},{k:"model",l:"Modelo por defecto",ph:"moonshot-v1-8k"}],
    ai_openrouter:   [{k:"api_key",l:"API Key",ph:"sk-or-..."},{k:"model",l:"Modelo por defecto",ph:"openai/gpt-4o-mini"}],
    ai_custom:       [{k:"api_key",l:"API Key",ph:"sk-..."},{k:"base_url",l:"Base URL",ph:"https://api.example.com/v1"},{k:"model",l:"Modelo por defecto",ph:"custom-model"}],
  };

  const startOAuth = async (cid) => {
    setTestResult(null);
    setSaveError("");
    const normalizedCredName = (credName || "default").trim() || "default";
    const w = window.open("about:blank", "oauth_popup", "width=520,height=620,scrollbars=yes");
    if (!w) {
      setTestResult("save_error");
      setSaveError("El navegador bloqueo la ventana OAuth. Permite popups para FlowCraft.");
      return;
    }
    try {
      w.document.write("<body style='font-family:monospace;background:#07071A;color:#FF5500;display:flex;align-items:center;justify-content:center;height:100vh;margin:0'>Conectando...</body>");
      const result = await apiFetch(
        `/oauth/start-url/${cid}?credential_name=${encodeURIComponent(normalizedCredName)}`,
        {},
        auth?.token
      );
      w.location.href = result.auth_url;
    } catch (e) {
      w.close();
      setTestResult("save_error");
      setSaveError(e.message);
      return;
    }
    const handler = (e) => {
      if (e.data?.type === "oauth_success" && e.data.connector === cid) {
        setConnected(p => ({...p, [cid]: true}));
        setTestResult("saved");
        onCredentialsChanged?.();
        window.removeEventListener("message", handler);
        w?.close();
      }
    };
    window.addEventListener("message", handler);
  };

  const saveApiKey = async () => {
    setSaving(true);
    setTestResult(null);
    setSaveError("");
    const normalizedCredName = (credName || "default").trim() || "default";
    try {
      await apiFetch(`/credentials/${selected}`, {
        method: "POST",
        body: JSON.stringify({ name: normalizedCredName, credentials: form }),
      }, auth?.token);
      setConnected(p => ({...p, [selected]: true}));
      setCredName(normalizedCredName);
      setSavedCreds(p => [...new Set([...p, normalizedCredName])]);
      setTestResult("saved");
      onCredentialsChanged?.();
    } catch (e) {
      setTestResult("save_error");
      setSaveError(e.message);
    }
    setSaving(false);
  };

  const saveServerCfg = async () => {
    setSaving(true); setTestResult(null);
    try {
      await apiFetch(`/credentials/${selected}`, {
        method: "POST",
        body: JSON.stringify({ name: "server_config", credentials: serverCfg }),
      }, auth?.token);
      setServerCfgSaved(true);
      setServerCfg({});
      setTestResult("saved");
    } catch (e) {
      setTestResult("save_error");
      setSaveError(e.message);
    }
    setSaving(false);
  };

  const testCredential = async () => {
    setTesting(true); setTestResult(null);
    try {
      const r = await apiFetch(`/connectors/${selected}/validate`, {
        method: "POST",
        body: JSON.stringify({ credentials: form }),
      }, auth?.token);
      setTestResult(r?.valid ? "ok" : "fail");
    } catch {
      // Backend offline — fall back to local validation
      const ok = Object.values(form).some(v => v?.length > 3);
      setTestResult(ok ? "ok" : "fail");
    }
    setTesting(false);
  };

  const disconnect = async (cid) => {
    try {
      await apiFetch(`/credentials/${cid}`, { method: "DELETE" }, auth?.token);
    } catch {}
    setConnected(p => { const n={...p}; delete n[cid]; return n; });
    if (selected === cid) setSavedCreds([]);
    onCredentialsChanged?.();
    if (selected === cid) setSelected(null);
  };

  const byCategory = Object.entries(CONNECTOR_CATS).map(([cat, meta]) => ({
    ...meta, cat,
    connectors: Object.entries(CONNECTORS).filter(([,c]) => c.cat === cat)
  }));

  return (
    <div className="credentials-modal-backdrop" style={{position:"fixed",inset:0,background:"var(--fc-modal-backdrop)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"'JetBrains Mono',monospace"}}>
      <style>{`
        .credentials-panel-body{min-height:0}
        .credentials-panel-list{min-height:0;scrollbar-gutter:stable}
        .credentials-panel-form{min-height:0;scrollbar-gutter:stable;overscroll-behavior:contain}
      `}</style>
      <div className="credentials-modal-card" style={{width:"min(940px,96vw)",height:"min(660px,92vh)",background:"var(--fc-modal-bg)",border:"1px solid var(--fc-modal-border)",borderRadius:14,display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"var(--fc-modal-shadow)"}}>

        {/* Header */}
        <div style={{padding:"13px 18px",borderBottom:"1px solid var(--fc-border-soft)",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,background:"rgba(0,212,170,.1)",border:"1px solid rgba(0,212,170,.22)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <Plug size={15} color="#00D4AA"/>
          </div>
          <div>
            <div style={{color:"#00D4AA",fontSize:13,fontWeight:700,letterSpacing:".06em"}}>CREDENCIALES</div>
            <div style={{color:"var(--fc-muted-soft)",fontSize:9,marginTop:1}}>{Object.keys(connected).length} servicios conectados</div>
          </div>
          <div style={{flex:1}}/>
          <button onClick={onClose} style={{background:"var(--fc-control-bg)",border:"1px solid var(--fc-control-border)",color:"var(--fc-muted)",borderRadius:6,padding:"6px 12px",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,fontSize:11}}>
            <X size={12}/> Cerrar
          </button>
        </div>

        <div className="credentials-panel-body" style={{flex:1,display:"flex",overflow:"hidden",minHeight:0}}>

          {/* Left: connector grid */}
          <div className="credentials-panel-list" style={{width:260,borderRight:"1px solid var(--fc-border-soft)",padding:14,overflowY:"auto",flexShrink:0,minHeight:0}}>
            {byCategory.map(cat => (
              <div key={cat.cat} style={{marginBottom:16}}>
                <div style={{color:"var(--fc-muted-soft)",fontSize:9,letterSpacing:".14em",marginBottom:7}}>{cat.label.toUpperCase()}</div>
                {cat.connectors.map(([cid, def]) => {
                  const isConn = !!connected[cid];
                  const isSel  = selected === cid;
                  const st = credentialStatusStyle(cid, isConn);
                  return (
                    <div key={cid} onClick={() => { setSelected(cid); setForm({}); setCredName("default"); setTestResult(null); setSaveError(""); }}
                      style={{display:"flex",alignItems:"center",gap:9,padding:"8px 10px",borderRadius:7,border:`1px solid ${isSel?"rgba(0,212,170,.35)":"var(--fc-control-border)"}`,background:isSel?"rgba(0,212,170,.07)":"var(--fc-control-bg)",cursor:"pointer",marginBottom:4,transition:"all .13s"}}>
                      <div style={{color:def.color,display:"flex",flexShrink:0}}>{def.icon}</div>
                      <span style={{flex:1,color:isSel?"#00A88A":"var(--fc-muted)",fontSize:10}}>{def.name}</span>
                      <span style={{fontSize:7.5,padding:"2px 5px",borderRadius:999,background:st.background,border:`1px solid ${st.border}`,color:st.color,whiteSpace:"nowrap"}}>
                        {credentialStatusLabel(cid, isConn)}
                      </span>
                      <div style={{width:7,height:7,borderRadius:"50%",background:isConn?"#00FF88":"var(--fc-soft)",boxShadow:isConn?"0 0 6px rgba(0,255,136,.5)":"none",flexShrink:0}}/>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Main: credential form */}
          {sel ? (
            <div className="credentials-panel-form" style={{flex:1,padding:20,overflowY:"auto",display:"flex",flexDirection:"column",gap:16,minHeight:0,minWidth:0}}>

              {/* Service header */}
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,background:`${sel.color}18`,border:`1px solid ${sel.color}30`,borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",color:sel.color}}>
                  {sel.icon}
                </div>
                <div>
                  <div style={{color:"var(--fc-text)",fontSize:14,fontWeight:600,fontFamily:"Plus Jakarta Sans"}}>{sel.name}</div>
                  <div style={{color:"var(--fc-muted-soft)",fontSize:9,marginTop:1}}>
                    {sel.auth === "oauth2" ? "OAuth 2.0" : sel.auth === "both" ? "API Key u OAuth 2.0" : "API Key"}
                    {(() => {
                      const isConn = !!connected[selected];
                      const st = credentialStatusStyle(selected, isConn);
                      return (
                        <span style={{marginLeft:8,color:st.color}}>
                          {credentialStatusLabel(selected, isConn)}
                        </span>
                      );
                    })()}
                  </div>
                </div>
                <div style={{flex:1}}/>
                {connected[selected] && (
                  <button onClick={() => disconnect(selected)}
                    style={{background:"rgba(255,50,50,.08)",border:"1px solid rgba(255,50,50,.15)",color:"#FF5555",borderRadius:6,padding:"5px 12px",cursor:"pointer",fontSize:9,fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
                    <WifiOff size={10}/> Desconectar
                  </button>
                )}
              </div>

              {/* Credential guide */}
              {guide && (
                <details open style={{background:"var(--fc-control-bg)",border:`1px solid ${sel.color}22`,borderRadius:9,overflow:"hidden"}}>
                  <summary style={{listStyle:"none",cursor:"pointer",padding:"9px 11px",display:"flex",alignItems:"center",gap:8,color:sel.color,fontSize:10,fontWeight:700,letterSpacing:".04em",borderBottom:"1px solid var(--fc-border-soft)"}}>
                    <Globe size={12}/>
                    <span style={{flex:1}}>Como conseguir la credencial</span>
                    {guide.docs && (
                      <a href={guide.docs} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}
                        style={{color:"var(--fc-muted)",fontSize:9,textDecoration:"none",fontWeight:500}}>
                        Guia oficial
                      </a>
                    )}
                    <ChevronDown size={12}/>
                  </summary>
                  <div style={{padding:"10px 12px 11px",display:"flex",flexDirection:"column",gap:9,maxHeight:240,overflowY:"auto"}}>
                    <div style={{color:"var(--fc-muted)",fontSize:10,lineHeight:1.55,fontFamily:"Plus Jakarta Sans"}}>
                      {guide.intro}
                    </div>
                    {guide.callback && (() => {
                      const base = API_BASE || window.location.origin;
                      const callbackUrl = `${base}/oauth/callback/${selected}`;
                      return (
                        <div style={{background:"var(--fc-code-bg)",border:"1px solid var(--fc-border-soft)",borderRadius:7,padding:8}}>
                          <div style={{color:"var(--fc-muted-soft)",fontSize:8,letterSpacing:".12em",marginBottom:5}}>Callback URL</div>
                          <div style={{display:"flex",alignItems:"center",gap:6}}>
                            <code style={{flex:1,color:"var(--fc-text)",fontSize:9,lineHeight:1.45,wordBreak:"break-all",fontFamily:"JetBrains Mono,monospace"}}>{callbackUrl}</code>
                            <button onClick={() => navigator.clipboard?.writeText(callbackUrl)}
                              style={{background:"var(--fc-control-bg)",border:"1px solid var(--fc-control-border)",color:"var(--fc-muted)",borderRadius:5,padding:5,cursor:"pointer",display:"flex"}}
                              title="Copiar Callback URL">
                              <Copy size={10}/>
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                    {guide.serverEnv?.length > 0 && (
                      <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                        {guide.serverEnv.map(v => (
                          <span key={v} style={{padding:"3px 7px",borderRadius:4,background:"rgba(255,184,0,.08)",border:"1px solid rgba(255,184,0,.15)",color:"#FFB800",fontSize:8}}>
                            {v}
                          </span>
                        ))}
                      </div>
                    )}
                    <ol style={{margin:"0 0 0 18px",padding:0,color:"var(--fc-muted)",fontSize:10,lineHeight:1.62,fontFamily:"Plus Jakarta Sans"}}>
                      {guide.steps.map(step => <li key={step} style={{paddingLeft:4,marginBottom:2}}>{step}</li>)}
                    </ol>
                    {guide.note && (
                      <div style={{display:"flex",gap:7,alignItems:"flex-start",color:"#E0A860",fontSize:9,lineHeight:1.5,background:"rgba(255,184,0,.06)",border:"1px solid rgba(255,184,0,.12)",borderRadius:7,padding:"7px 8px"}}>
                        <AlertTriangle size={11} style={{flexShrink:0,marginTop:1}}/>
                        <span>{guide.note}</span>
                      </div>
                    )}
                  </div>
                </details>
              )}

              {/* Server app config — for OAuth connectors with serverEnv */}
              {guide?.serverEnv?.length > 0 && (isOAuth || isBoth) && (
                <div>
                  <div style={{color:"#453020",fontSize:9,letterSpacing:".12em",marginBottom:6}}>CONFIGURACIÓN DE LA APP</div>
                  <div style={{background:"rgba(255,184,0,.04)",border:"1px solid rgba(255,184,0,.14)",borderRadius:8,padding:12,display:"flex",flexDirection:"column",gap:10}}>
                    {serverCfgSaved && !Object.values(serverCfg).some(v=>v) ? (
                      <div style={{display:"flex",alignItems:"center",gap:6,color:"#70A030",fontSize:9}}>
                        <CheckCircle size={10}/> App configurada — ya puedes conectar con OAuth
                      </div>
                    ) : (
                      <div style={{color:"#5A4A20",fontSize:9,lineHeight:1.55}}>
                        Crea una app de desarrollador y pega aquí el App ID y Secret para activar OAuth.
                      </div>
                    )}
                    {guide.serverEnv.map(envKey => (
                      <div key={envKey}>
                        <div style={{color:"#504020",fontSize:8,letterSpacing:".1em",marginBottom:4}}>{envKey}</div>
                        <input
                          type="password"
                          value={serverCfg[envKey] || ""}
                          onChange={e => setServerCfg(p => ({...p, [envKey]: e.target.value}))}
                          placeholder={serverCfgSaved ? "••••••• (configurado)" : "Pega el valor aquí"}
                          style={{width:"100%",background:"#07071B",border:"1px solid rgba(255,184,0,.22)",borderRadius:6,padding:"7px 10px",color:"#C0A030",fontSize:11,fontFamily:"JetBrains Mono,monospace",outline:"none"}}
                        />
                      </div>
                    ))}
                    {Object.values(serverCfg).some(v=>v) && (
                      <button onClick={saveServerCfg} disabled={saving}
                        style={{padding:"8px 0",borderRadius:7,border:"1px solid rgba(255,184,0,.4)",background:"rgba(255,184,0,.12)",color:"#C89000",fontSize:11,cursor:"pointer",fontFamily:"inherit",width:"100%",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                        <Save size={11}/> Guardar configuración de app
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Credential name */}
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".12em",marginBottom:6}}>NOMBRE DE CREDENCIAL</div>
                {savedCreds.length > 0 && (
                  <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:8}}>
                    {savedCreds.map(n=>(
                      <button key={n} onClick={()=>setCredName(n)}
                        style={{padding:"3px 10px",borderRadius:20,fontSize:10,fontFamily:"inherit",cursor:"pointer",
                          background:credName===n?`${sel?.color||"#00D4AA"}22`:"rgba(255,255,255,.04)",
                          border:`1px solid ${credName===n?(sel?.color||"#00D4AA")+"50":"rgba(255,255,255,.08)"}`,
                          color:credName===n?(sel?.color||"#00D4AA"):"#6060A0",transition:"all .12s"}}>
                        {n}
                      </button>
                    ))}
                  </div>
                )}
                <input value={credName} onChange={e => setCredName(e.target.value)}
                  style={{width:"100%",background:"#07071B",border:"1px solid rgba(255,255,255,.07)",borderRadius:6,padding:"7px 10px",color:"#9090C0",fontSize:11,fontFamily:"inherit",outline:"none"}}
                  placeholder="default"/>
                <div style={{color:"#242448",fontSize:9,marginTop:3}}>Selecciona una existente o escribe un nombre nuevo</div>
              </div>

              {/* OAuth button */}
              {(isOAuth || isBoth) && (
                <div>
                  <div style={{color:"#303058",fontSize:9,letterSpacing:".12em",marginBottom:8}}>OAUTH 2.0</div>
                  <button onClick={() => startOAuth(selected)}
                    style={{display:"flex",alignItems:"center",gap:8,padding:"10px 16px",background:`${sel.color}18`,border:`1px solid ${sel.color}35`,borderRadius:8,color:sel.color,cursor:"pointer",fontSize:11,fontFamily:"inherit",width:"100%",justifyContent:"center",transition:"all .14s"}}>
                    <Wifi size={13}/> Conectar con {sel.name}
                  </button>
                  {isBoth && <div style={{color:"#282848",fontSize:9,textAlign:"center",marginTop:8,marginBottom:8}}>— o usar API Key abajo —</div>}
                </div>
              )}

              {/* API key fields */}
              {(!isOAuth || isBoth) && (FIELD_DEFS[selected]||[]).map(f => (
                <div key={f.k}>
                  <div style={{color:"#303058",fontSize:9,letterSpacing:".12em",marginBottom:6}}>{f.l.toUpperCase()}</div>
                  <div style={{position:"relative"}}>
                    <input
                      type={showKey[f.k] ? "text" : "password"}
                      value={form[f.k] || ""}
                      onChange={e => setForm(p => ({...p, [f.k]: e.target.value}))}
                      placeholder={f.ph}
                      style={{width:"100%",background:"#07071B",border:"1px solid rgba(255,255,255,.07)",borderRadius:6,padding:"8px 36px 8px 10px",color:"#A0A8D8",fontSize:11,fontFamily:"JetBrains Mono,monospace",outline:"none",letterSpacing:".02em"}}
                    />
                    <button onClick={() => setShowKey(p => ({...p, [f.k]: !p[f.k]}))}
                      style={{position:"absolute",right:8,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"#3A3A68",cursor:"pointer",display:"flex",padding:0}}>
                      {showKey[f.k] ? <EyeOff size={13}/> : <Eye size={13}/>}
                    </button>
                  </div>
                </div>
              ))}

              {/* Test / save result */}
              {testResult && (
                <div style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",borderRadius:7,
                  background: testResult==="ok"||testResult==="saved" ? "rgba(0,255,136,.07)" : "rgba(255,50,50,.07)",
                  border:`1px solid ${testResult==="ok"||testResult==="saved" ? "rgba(0,255,136,.2)" : "rgba(255,50,50,.2)"}`}}>
                  {testResult==="ok"    && <><CheckCircle size={13} color="#00FF88"/><span style={{color:"#00FF88",fontSize:10}}>Conexión exitosa</span></>}
                  {testResult==="saved" && <><CheckCircle size={13} color="#00FF88"/><span style={{color:"#00FF88",fontSize:10}}>Credenciales guardadas</span></>}
                  {testResult==="fail"  && <><AlertTriangle size={13} color="#FF5555"/><span style={{color:"#FF5555",fontSize:10}}>Conexión fallida — revisa las credenciales</span></>}
                  {testResult==="save_error" && <><AlertTriangle size={13} color="#FF5555"/><span style={{color:"#FF5555",fontSize:10}}>Error al guardar: {saveError}</span></>}
                </div>
              )}

              {/* Actions */}
              {!isOAuth && (
                <div style={{display:"flex",gap:8,marginTop:"auto"}}>
                  <button onClick={testCredential} disabled={testing}
                    style={{flex:1,padding:"9px 0",borderRadius:7,border:"1px solid rgba(255,255,255,.08)",background:"rgba(255,255,255,.03)",color:"#6060A0",fontSize:11,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                    {testing ? <><RefreshCw size={11} style={{animation:"spin 1s linear infinite"}}/> Probando...</> : <><Activity size={11}/> Probar</>}
                  </button>
                  <button onClick={saveApiKey} disabled={saving}
                    style={{flex:2,padding:"9px 0",borderRadius:7,border:"1px solid rgba(0,212,170,.35)",background:"rgba(0,212,170,.12)",color:"#00D4AA",fontSize:11,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                    {saving ? <><RefreshCw size={11} style={{animation:"spin 1s linear infinite"}}/> Guardando...</> : <><Save size={11}/> Guardar</>}
                  </button>
                </div>
              )}

              {/* Available actions */}
              <div style={{borderTop:"1px solid rgba(255,255,255,.04)",paddingTop:14}}>
                <div style={{color:"#242448",fontSize:9,letterSpacing:".12em",marginBottom:7}}>ACCIONES DISPONIBLES</div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {sel.actions.map(a => (
                    <div key={a} style={{padding:"3px 9px",borderRadius:4,background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.06)",color:"#404070",fontSize:9}}>{a}</div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:10,color:"#1E1E38"}}>
              <Plug size={28} style={{opacity:.3}}/>
              <div style={{fontSize:10,letterSpacing:".1em"}}>Selecciona un servicio</div>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// CONNECTOR PICKER — step 1: service  /  step 2: action
// ════════════════════════════════════════════════════════════════════
function ConnectorPicker({ position, onPick, onClose }) {
  const [search,   setSearch]  = useState("");
  const [step,     setStep]    = useState(1);
  const [chosenId, setChosen]  = useState(null);
  const chosenDef = chosenId ? CONNECTORS[chosenId] : null;

  const filtered = Object.entries(CONNECTORS).filter(([,c]) =>
    !search || c.name.toLowerCase().includes(search.toLowerCase())
  );
  const byCategory = Object.entries(CONNECTOR_CATS).map(([cat, meta]) => ({
    ...meta, cat,
    connectors: filtered.filter(([,c]) => c.cat === cat),
  })).filter(c => c.connectors.length > 0);

  const pickConnector = (cid) => { setChosen(cid); setStep(2); };
  const pickAction    = (action) => { onPick(chosenId, action); onClose(); };

  const clamp = (v, max) => Math.min(v, max - 10);

  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,zIndex:900}}>
      <div onClick={e => e.stopPropagation()}
        style={{position:"fixed",
                left:clamp(position.x, (typeof window!=="undefined"?window.innerWidth:800)-290),
                top:clamp(position.y,  (typeof window!=="undefined"?window.innerHeight:600)-440),
                width:280,maxHeight:420,background:"#0A0A1C",
                border:"1px solid rgba(0,212,170,.2)",borderRadius:10,
                overflow:"hidden",boxShadow:"0 8px 40px rgba(0,0,0,.6)",
                zIndex:901,fontFamily:"JetBrains Mono,monospace",
                display:"flex",flexDirection:"column"}}>

        {/* Header */}
        <div style={{padding:"10px 12px",borderBottom:"1px solid rgba(255,255,255,.05)",flexShrink:0}}>
          {step === 2 && (
            <button onClick={() => setStep(1)}
              style={{background:"none",border:"none",color:"#3A3A68",cursor:"pointer",
                      fontSize:9,fontFamily:"inherit",marginBottom:5,
                      display:"flex",alignItems:"center",gap:4,padding:0}}>
              ← Back
            </button>
          )}
          <div style={{color:"#00D4AA",fontSize:10,letterSpacing:".12em",marginBottom:step===1?6:3}}>
            {step === 1 ? "SELECT CONNECTOR" : chosenDef?.name.toUpperCase()}
          </div>
          {step === 1 && (
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              style={{width:"100%",background:"#07071A",border:"1px solid rgba(255,255,255,.07)",
                      borderRadius:5,padding:"5px 8px",color:"#9090C0",fontSize:10,
                      fontFamily:"inherit",outline:"none"}}/>
          )}
          {step === 2 && <div style={{color:"#303058",fontSize:9}}>Choose an action</div>}
        </div>

        {/* Step 1: connectors */}
        {step === 1 && (
          <div style={{overflowY:"auto",flex:1,padding:"8px 8px"}}>
            {byCategory.map(cat => (
              <div key={cat.cat}>
                <div style={{color:"#242448",fontSize:8,letterSpacing:".14em",
                             padding:"6px 6px 4px",marginTop:4}}>{cat.label.toUpperCase()}</div>
                {cat.connectors.map(([cid, def]) => (
                  <div key={cid} onClick={() => pickConnector(cid)}
                    style={{display:"flex",alignItems:"center",gap:9,padding:"7px 8px",
                            borderRadius:6,cursor:"pointer",transition:"background .1s"}}
                    onMouseOver={e => e.currentTarget.style.background="rgba(0,212,170,.08)"}
                    onMouseOut={e  => e.currentTarget.style.background="transparent"}>
                    <span style={{color:def.color,display:"flex"}}>{def.icon}</span>
                    <span style={{color:"#8080B0",fontSize:10,flex:1}}>{def.name}</span>
                    <span style={{color:"#242448",fontSize:8}}>{def.actions.length}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Step 2: actions */}
        {step === 2 && chosenDef && (
          <div style={{overflowY:"auto",flex:1,padding:"8px 8px"}}>
            {chosenDef.actions.map(action => (
              <div key={action} onClick={() => pickAction(action)}
                style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",
                        borderRadius:6,cursor:"pointer",border:"1px solid transparent",
                        transition:"all .1s"}}
                onMouseOver={e => {
                  e.currentTarget.style.background=`${chosenDef.color}12`;
                  e.currentTarget.style.borderColor=`${chosenDef.color}30`;
                }}
                onMouseOut={e => {
                  e.currentTarget.style.background="transparent";
                  e.currentTarget.style.borderColor="transparent";
                }}>
                <span style={{color:chosenDef.color,display:"flex"}}>{chosenDef.icon}</span>
                <span style={{color:"#A0A8D8",fontSize:10}}>{action}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// SCHEDULER PANEL
// ════════════════════════════════════════════════════════════════════
function SchedulerPanel({ nodes, onClose, onUpdate }) {
  const triggers = nodes.filter(n => n.type === "trigger");
  const [selId, setSelId] = useState(triggers[0]?.id||null);
  const [schedules, setSchedules] = useState(() =>
    Object.fromEntries(triggers.map(n => [n.id, {
      enabled: n.config?.enabled !== false,
      cron: n.config?.cron || "0 8 * * 1",
      ...parseCron(n.config?.cron || "0 8 * * 1"),
    }]))
  );
  const sch = schedules[selId] || { enabled:true, cron:"0 8 * * 1", minutes:[0], hours:[8], weekdays:[1] };
  const selNode = nodes.find(n=>n.id===selId);
  const nextRuns = useMemo(()=>{ try{return getNextRuns(sch.cron);}catch{return [];} },[sch.cron]);
  const upd = p => setSchedules(prev=>({...prev,[selId]:{...prev[selId],...p}}));
  const toggleDay  = d => { const c=sch.weekdays||[]; const n=c.includes(d)?c.filter(x=>x!==d):[...c,d]; upd({weekdays:n,cron:buildCron(sch.minutes,sch.hours,n)}); };
  const toggleHour = h => { const c=sch.hours||[];    const n=c.includes(h)?c.filter(x=>x!==h):[...c,h]; upd({hours:n,cron:buildCron(sch.minutes,n,sch.weekdays)}); };
  const toggleMin  = m => { const c=sch.minutes||[];  const n=c.includes(m)?c.filter(x=>x!==m):[...c,m]; upd({minutes:n,cron:buildCron(n,sch.hours,sch.weekdays)}); };
  const setCronDirect = v => { const p=parseCron(v); upd({cron:v,...p}); };
  const PRESETS = [
    {label:"Daily 8am",    cron:"0 8 * * *",      minutes:[0],hours:[8],   weekdays:[0,1,2,3,4,5,6]},
    {label:"Weekdays 8am", cron:"0 8 * * 1-5",    minutes:[0],hours:[8],   weekdays:[1,2,3,4,5]},
    {label:"MWF 7pm",      cron:"0 19 * * 1,3,5", minutes:[0],hours:[19],  weekdays:[1,3,5]},
    {label:"TTS 11am",     cron:"0 11 * * 2,4,6", minutes:[0],hours:[11],  weekdays:[2,4,6]},
    {label:"Every hour",   cron:"0 * * * *",       minutes:[0],hours:Array.from({length:24},(_,i)=>i),weekdays:[0,1,2,3,4,5,6]},
    {label:"Mon 8am",      cron:"0 8 * * 1",       minutes:[0],hours:[8],   weekdays:[1]},
  ];
  const HLABELS = Array.from({length:24},(_,h)=>`${h%12||12}${h<12?"a":"p"}`);
  const PEAK = [8,9,10,11,12,13,18,19,20,21];
  const saveSchedules = async () => {
    try {
      await onUpdate(schedules);
      onClose();
    } catch {}
  };
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(4,4,14,.88)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"'JetBrains Mono',monospace"}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"min(920px,96vw)",height:"min(650px,92vh)",background:"#09091A",border:"1px solid rgba(112,144,255,.18)",borderRadius:14,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{padding:"13px 18px",borderBottom:"1px solid rgba(112,144,255,.1)",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,background:"rgba(112,144,255,.1)",border:"1px solid rgba(112,144,255,.22)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}><Clock size={15} color="#7090FF"/></div>
          <div><div style={{color:"#7090FF",fontSize:13,fontWeight:700,letterSpacing:".06em"}}>PROGRAMADOR VISUAL</div><div style={{color:"#28284A",fontSize:9,marginTop:1}}>Configura cuándo se ejecuta cada disparador</div></div>
          <div style={{flex:1}}/>
          <button onClick={saveSchedules} style={{background:"rgba(255,85,0,.15)",border:"1px solid rgba(255,85,0,.35)",color:"#FF6622",borderRadius:6,padding:"7px 16px",cursor:"pointer",fontSize:11,fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}><Save size={11}/> Guardar</button>
          <button onClick={onClose} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",color:"#505080",borderRadius:6,padding:"7px 12px",cursor:"pointer",fontSize:12,fontFamily:"inherit",display:"flex",alignItems:"center"}}><X size={12}/></button>
        </div>
        <div style={{flex:1,display:"flex",overflow:"hidden"}}>
          <div style={{width:195,borderRight:"1px solid rgba(255,85,0,.07)",padding:12,display:"flex",flexDirection:"column",gap:5,overflowY:"auto",flexShrink:0}}>
            <div style={{color:"#282848",fontSize:9,letterSpacing:".16em",marginBottom:3}}>DISPARADORES</div>
            {triggers.length===0 && <div style={{color:"#282848",fontSize:10,paddingTop:20,lineHeight:1.8,textAlign:"center"}}>Sin disparadores</div>}
            {triggers.map(n=>{
              const s=schedules[n.id],isSel=selId===n.id;
              return(<div key={n.id} onClick={()=>setSelId(n.id)} style={{padding:10,borderRadius:8,border:`1px solid ${isSel?"rgba(255,85,0,.38)":"rgba(255,255,255,.05)"}`,background:isSel?"rgba(255,85,0,.07)":"rgba(255,255,255,.02)",cursor:"pointer",transition:"all .14s"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
                  <div style={{display:"flex",alignItems:"center",gap:5,color:isSel?"#FF7744":"#606090"}}><Zap size={10}/><span style={{fontSize:10}}>{n.subtype}</span></div>
                  <div onClick={e=>{e.stopPropagation();setSchedules(p=>({...p,[n.id]:{...p[n.id],enabled:!p[n.id]?.enabled}}))}} style={{width:28,height:15,borderRadius:8,background:s?.enabled?"rgba(255,85,0,.35)":"rgba(255,255,255,.07)",position:"relative",cursor:"pointer",transition:"background .2s",flexShrink:0}}>
                    <div style={{width:11,height:11,borderRadius:"50%",background:s?.enabled?"#FF5500":"#383860",position:"absolute",top:2,left:s?.enabled?15:2,transition:"left .2s",boxShadow:s?.enabled?"0 0 6px rgba(255,85,0,.5)":"none"}}/>
                  </div>
                </div>
                <div style={{color:"#353565",fontSize:9}}>{s?.cron||"—"}</div>
                <div style={{color:"#262646",fontSize:8,marginTop:2}}>{cronToHuman(s?.cron||"")}</div>
              </div>);
            })}
          </div>
          {selId&&selNode ? (
            <div style={{flex:1,minHeight:0,padding:"16px 18px",overflowY:"auto",display:"flex",flexDirection:"column",gap:15}}>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:7}}>EXPRESIÓN CRON</div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <input value={sch.cron} onChange={e=>setCronDirect(e.target.value)} style={{flex:1,background:"#07071B",border:"1px solid rgba(255,85,0,.22)",borderRadius:7,padding:"9px 12px",color:"#FF5500",fontSize:14,fontFamily:"JetBrains Mono,monospace",outline:"none",letterSpacing:".1em"}}/>
                  <div style={{color:"#484880",fontSize:9,padding:"7px 10px",background:"rgba(255,255,255,.02)",borderRadius:6,border:"1px solid rgba(255,255,255,.05)",minWidth:155}}>{cronToHuman(sch.cron)}</div>
                </div>
              </div>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:7}}>PRESETS</div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {PRESETS.map(p=><button key={p.label} onClick={()=>upd({cron:p.cron,...p})} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",borderRadius:5,padding:"5px 10px",color:"#606098",fontSize:9,cursor:"pointer",fontFamily:"inherit"}} onMouseOver={e=>{e.currentTarget.style.background="rgba(255,85,0,.1)";e.currentTarget.style.color="#FF7744";}} onMouseOut={e=>{e.currentTarget.style.background="rgba(255,255,255,.03)";e.currentTarget.style.color="#606098";}}>{p.label}</button>)}
                </div>
              </div>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:8}}>DÍAS</div>
                <div style={{display:"flex",gap:5}}>
                  {DAYS_ES.map((d,i)=>{const on=sch.weekdays?.includes(i);return(<div key={d} onClick={()=>toggleDay(i)} style={{flex:1,padding:"10px 3px",borderRadius:7,border:`1px solid ${on?"rgba(255,85,0,.45)":"rgba(255,255,255,.06)"}`,background:on?"rgba(255,85,0,.13)":"rgba(255,255,255,.02)",cursor:"pointer",textAlign:"center"}}><div style={{fontSize:10,color:on?"#FF7744":"#424268",fontWeight:on?600:400}}>{d}</div></div>);})}
                </div>
              </div>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:7}}>HORAS</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(12,1fr)",gap:3}}>
                  {Array.from({length:24},(_,h)=>{const on=sch.hours?.includes(h),peak=PEAK.includes(h);return(<div key={h} onClick={()=>toggleHour(h)} style={{padding:"7px 2px",borderRadius:5,border:`1px solid ${on?"rgba(255,85,0,.45)":"rgba(255,255,255,.05)"}`,background:on?"rgba(255,85,0,.16)":peak?"rgba(255,184,0,.04)":"rgba(255,255,255,.01)",cursor:"pointer",textAlign:"center"}}><div style={{fontSize:9,color:on?"#FF7744":peak?"#504030":"#353565"}}>{HLABELS[h]}</div></div>);})}
                </div>
              </div>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:7}}>MINUTOS</div>
                <div style={{display:"flex",gap:5}}>
                  {[0,15,30,45].map(m=>{const on=sch.minutes?.includes(m);return(<div key={m} onClick={()=>toggleMin(m)} style={{padding:"8px 20px",borderRadius:6,border:`1px solid ${on?"rgba(255,85,0,.45)":"rgba(255,255,255,.06)"}`,background:on?"rgba(255,85,0,.13)":"rgba(255,255,255,.02)",cursor:"pointer"}}><span style={{fontSize:12,color:on?"#FF7744":"#424268"}}>:{m.toString().padStart(2,"0")}</span></div>);})}
                </div>
              </div>
              <div>
                <div style={{color:"#303058",fontSize:9,letterSpacing:".13em",marginBottom:8}}>MAPA SEMANAL</div>
                <div style={{display:"grid",gridTemplateColumns:"32px repeat(24,1fr)",gap:2}}>
                  <div/>{Array.from({length:24},(_,h)=><div key={h} style={{textAlign:"center",color:"#242444",fontSize:8}}>{h===0||h%6===0?h:""}</div>)}
                  {DAYS_ES.map((day,di)=>[<div key={`l${di}`} style={{color:"#424268",fontSize:9,display:"flex",alignItems:"center"}}>{day}</div>,...Array.from({length:24},(_,h)=>{const active=sch.weekdays?.includes(di)&&sch.hours?.includes(h);return <div key={`${di}-${h}`} style={{height:14,borderRadius:2,background:active?"#FF5500":"rgba(255,255,255,.03)",opacity:active?.8:1}}/>;})]).flat()}
                </div>
              </div>
            </div>
          ):(
            <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",color:"#282848",fontSize:11}}>Select a trigger node</div>
          )}
          <div style={{width:195,borderLeft:"1px solid rgba(255,85,0,.07)",padding:14,display:"flex",flexDirection:"column",gap:8,flexShrink:0,overflowY:"auto"}}>
            <div style={{color:"#303058",fontSize:9,letterSpacing:".13em"}}>PRÓXIMAS</div>
            {nextRuns.length===0?<div style={{color:"#282848",fontSize:10}}>Sin ejecuciones programadas.</div>:nextRuns.map((run,i)=>{const f=formatRun(run);return(<div key={i} style={{padding:"8px 10px",borderRadius:7,border:`1px solid ${i===0?"rgba(255,85,0,.2)":"rgba(255,255,255,.04)"}`,background:i===0?"rgba(255,85,0,.05)":"rgba(255,255,255,.02)"}}><div style={{color:i===0?"#FF6622":"#484878",fontSize:10,marginBottom:2,fontWeight:i===0?600:400}}>{f.full}</div><div style={{color:i===0?"rgba(255,85,0,.55)":"#252545",fontSize:9}}>{f.rel}</div></div>);})}
            <div style={{marginTop:"auto",padding:11,borderRadius:8,background:"rgba(255,85,0,.05)",border:"1px solid rgba(255,85,0,.1)"}}>
              <div style={{color:"#303058",fontSize:9,letterSpacing:".1em",marginBottom:5}}>ACTIVOS</div>
              <div style={{color:"#FF5500",fontSize:24,fontWeight:700}}>{Object.values(schedules).filter(s=>s.enabled).length}<span style={{fontSize:12,color:"#383868",fontWeight:400}}> / {triggers.length}</span></div>
              <div style={{color:"#303058",fontSize:9,marginTop:2}}>disparadores activos</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// AUTH SCREEN
// ════════════════════════════════════════════════════════════════════
function AuthScreen({ onAuth }) {
  const [mode,setMode]=useState("login");
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [showPw,setShowPw]=useState(false);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(false);
  const [googleBusy,setGoogleBusy]=useState(false);
  const [step,setStep]=useState(0);
  const [policyAccepted,setPolicyAccepted]=useState(()=>{
    try { return localStorage.getItem("flowcraft_policy_ack")==="accepted"; }
    catch { return false; }
  });
  useEffect(()=>{const t=setTimeout(()=>setStep(1),80);return()=>clearTimeout(t);},[]);
  useEffect(()=>{
    const p=new URLSearchParams(window.location.search);
    if(p.get("auth_error")){
      setError("La sesión expiró o fue interrumpida. Intenta de nuevo.");
      window.history.replaceState({},"",window.location.pathname);
    }
  },[]);
  const DEMO = {admin:"flowcraft2024",demo:"demo"};
  const setPolicyAck=()=>{
    setPolicyAccepted(true);
    try {
      localStorage.setItem("flowcraft_policy_ack","accepted");
    } catch {}
  };
  const requirePolicyAck=()=>{
    if(policyAccepted) return true;
    setError("Primero acepta el aviso de privacidad y cookies.");
    return false;
  };
  const submit=async()=>{
    setError("");
    if(!requirePolicyAck()) return;
    if(!username.trim()||!password.trim()){setError("All fields are required.");return;}
    if(mode==="register"&&password!==confirm){setError("Las contraseñas no coinciden.");return;}
    if(mode==="register"&&password.length<8){setError("La contraseña debe tener al menos 8 caracteres.");return;}
    setLoading(true);
    try {
      const endpoint = mode==="login" ? "/auth/login" : "/auth/register";
      const result = await apiFetch(endpoint, {
        method:"POST",
        body:JSON.stringify({username:username.trim(),password}),
      });
      onAuth({token:result.access_token, username:result.username||username.trim(), id:1});
    } catch(e) {
      const offline = e.message.includes("Failed to fetch")||e.message.includes("NetworkError")||e.message.includes("net::");
      if(offline) {
        if(mode==="login") {
          if(DEMO[username]&&DEMO[username]===password){
            const token=btoa(JSON.stringify({sub:username,iat:Date.now(),exp:Date.now()+86400000}));
            onAuth({token,username,id:1});
          } else setError("Invalid credentials. (backend offline — try admin / flowcraft2024)");
        } else {
          const token=btoa(JSON.stringify({sub:username,iat:Date.now(),exp:Date.now()+86400000}));
          onAuth({token,username,id:1});
        }
      } else {
        setError(e.message||"Authentication failed");
      }
    }
    setLoading(false);
  };
  const startGoogleLogin=async()=>{
    setError("");
    if(!requirePolicyAck()) return;
    setGoogleBusy(true);
    try {
      const result = await apiFetch("/auth/google/start-url");
      window.location.href = result.auth_url;
    } catch(e) {
      setError(e.message || "Google login unavailable");
      setGoogleBusy(false);
    }
  };
  const onKey=e=>{if(e.key==="Enter")submit();};
  const inp=(val,set,type,ph,icon)=>(
    <div style={{position:"relative",marginBottom:12}}>
      <div style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#3A3A68",pointerEvents:"none",display:"flex"}}>{icon}</div>
      <input type={type} value={val} onChange={e=>set(e.target.value)} onKeyDown={onKey} placeholder={ph} autoComplete="off"
        style={{width:"100%",background:"#07071A",border:"1px solid rgba(255,255,255,.08)",borderRadius:8,padding:"11px 12px 11px 38px",color:"#D0D4F8",fontSize:13,fontFamily:"'JetBrains Mono',monospace",outline:"none",transition:"border-color .15s"}}
        onFocus={e=>e.target.style.borderColor="rgba(255,85,0,.4)"} onBlur={e=>e.target.style.borderColor="rgba(255,255,255,.08)"}/>
      {ph==="Contraseña"&&<button onClick={()=>setShowPw(p=>!p)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"#3A3A68",cursor:"pointer",display:"flex",padding:0}}>{showPw?<EyeOff size={14}/>:<Eye size={14}/>}</button>}
    </div>
  );
  return(
    <div style={{width:"100%",height:"100vh",background:"#070711",display:"flex",alignItems:"center",justifyContent:"center",position:"relative",overflow:"hidden",fontFamily:"'JetBrains Mono',monospace"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');*{box-sizing:border-box;margin:0;padding:0}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <svg style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}><defs><pattern id="ag" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,85,0,.04)" strokeWidth=".5"/></pattern></defs><rect width="100%" height="100%" fill="url(#ag)"/></svg>
      <div style={{position:"absolute",width:500,height:500,borderRadius:"50%",background:"radial-gradient(circle,rgba(255,85,0,.06) 0%,transparent 70%)",top:"50%",left:"50%",transform:"translate(-50%,-50%)",pointerEvents:"none"}}/>
      <div style={{width:380,opacity:step?1:0,transform:step?"none":"translateY(20px)",transition:"opacity .4s ease,transform .4s ease"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:52,height:52,background:"rgba(255,85,0,.1)",border:"1px solid rgba(255,85,0,.25)",borderRadius:14,marginBottom:14,boxShadow:"0 0 24px rgba(255,85,0,.15)"}}><Workflow size={24} color="#FF5500"/></div>
          <div style={{color:"#FF5500",fontSize:20,fontWeight:700,letterSpacing:".12em",marginBottom:4}}>FLOWCRAFT</div>
          <div style={{color:"#2A2A48",fontSize:10,letterSpacing:".1em"}}>VISUAL WORKFLOW AUTOMATION</div>
        </div>
        <div style={{background:"#0A0A1A",border:"1px solid rgba(255,255,255,.07)",borderRadius:12,padding:28,boxShadow:"0 24px 60px rgba(0,0,0,.5)"}}>
          <div style={{display:"flex",gap:0,marginBottom:24,background:"rgba(255,255,255,.03)",borderRadius:7,padding:3,border:"1px solid rgba(255,255,255,.06)"}}>
            {["login","register"].map(m=><button key={m} onClick={()=>{setMode(m);setError("");}} style={{flex:1,padding:"7px 0",borderRadius:5,border:"none",background:mode===m?"rgba(255,85,0,.18)":"transparent",color:mode===m?"#FF6622":"#404068",fontSize:10,cursor:"pointer",fontFamily:"inherit",letterSpacing:".08em",transition:"all .15s",fontWeight:mode===m?600:400}}>{m==="login"?"INGRESAR":"REGISTRARSE"}</button>)}
          </div>
          {inp(username,setUsername,"text","Usuario",<User size={14}/>)}
          {inp(password,setPassword,showPw?"text":"password","Contraseña",<Key size={14}/>)}
          {mode==="register"&&inp(confirm,setConfirm,"password","Confirm password",<Shield size={14}/>)}
          <div style={{margin:"2px 0 12px",padding:"10px 11px",borderRadius:8,border:"1px solid rgba(255,255,255,.08)",background:policyAccepted?"rgba(0,212,170,.045)":"rgba(255,255,255,.025)"}}>
            {policyAccepted?(
              <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
                <CheckCircle size={13} color="#00D4AA" style={{marginTop:2,flexShrink:0}}/>
                <span style={{color:"#9DEFE0",fontSize:10,lineHeight:1.55}}>
                  <strong style={{color:"#00D4AA"}}>Politicas aceptadas.</strong> Aviso de privacidad y cookies en modo <strong style={{color:"#00D4AA"}}>Solo consulta</strong>: FlowCraft usa cookies esenciales de sesion para mantener tu acceso seguro y tratar tus datos conforme a sus politicas.
                </span>
              </div>
            ):(
              <label style={{display:"flex",gap:9,alignItems:"flex-start",cursor:"pointer"}}>
                <input
                  type="checkbox"
                  checked={false}
                  onChange={e=>{if(e.target.checked) setPolicyAck();}}
                  style={{marginTop:2,accentColor:"#00D4AA"}}
                />
                <span style={{color:"#8080B0",fontSize:10,lineHeight:1.55}}>
                  Aviso de privacidad y cookies: acepto las Condiciones del servicio y que FlowCraft use cookies esenciales de sesion para mantener mi acceso seguro y tratar mis datos conforme a sus politicas.
                </span>
              </label>
            )}
            <div style={{display:"flex",gap:10,marginTop:7,marginLeft:policyAccepted?22:24,fontSize:9}}>
              <a href="/privacy/" target="_blank" rel="noreferrer" style={{color:"#00D4AA",textDecoration:"none"}}>Politica de privacidad</a>
              <a href="/terms/" target="_blank" rel="noreferrer" style={{color:"#00D4AA",textDecoration:"none"}}>Condiciones</a>
              <a href="/data-deletion/" target="_blank" rel="noreferrer" style={{color:"#00D4AA",textDecoration:"none"}}>Eliminacion de datos</a>
            </div>
          </div>
          {error&&<div style={{display:"flex",alignItems:"center",gap:7,background:"rgba(255,50,50,.08)",border:"1px solid rgba(255,50,50,.18)",borderRadius:6,padding:"8px 10px",marginBottom:12}}><AlertTriangle size={12} color="#FF5555"/><span style={{color:"#FF5555",fontSize:10}}>{error}</span></div>}
          <button onClick={submit} disabled={loading} style={{width:"100%",padding:"12px 0",borderRadius:8,border:"1px solid rgba(255,85,0,.4)",background:loading?"rgba(255,85,0,.1)":"rgba(255,85,0,.18)",color:loading?"#553322":"#FF6622",fontSize:12,cursor:loading?"not-allowed":"pointer",fontFamily:"inherit",letterSpacing:".08em",fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:16}}>
            {loading?<><Circle size={12} style={{animation:"spin 1s linear infinite"}}/> AUTENTICANDO...</>:mode==="login"?<><LogIn size={13}/> INGRESAR</>:<><UserPlus size={13}/> CREAR CUENTA</>}
          </button>
          {mode==="login"&&(
            <button onClick={startGoogleLogin} disabled={googleBusy} style={{width:"100%",padding:"11px 0",borderRadius:8,border:"1px solid rgba(66,133,244,.28)",background:"rgba(66,133,244,.08)",color:googleBusy?"#3B4D72":"#AFC8FF",fontSize:12,cursor:googleBusy?"not-allowed":"pointer",fontFamily:"inherit",letterSpacing:".04em",fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:16}}>
              {googleBusy?<Circle size={12} style={{animation:"spin 1s linear infinite"}}/>:<Mail size={13}/>} Continuar con Google
            </button>
          )}
        </div>
        <div style={{textAlign:"center",marginTop:18,color:"#1E1E35",fontSize:9,letterSpacing:".1em"}}>FLOWCRAFT v0.2  ·  OPEN SOURCE  ·  MIT LICENSE</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// FLOWS MANAGER
// ════════════════════════════════════════════════════════════════════
function FlowsManagerPanel({ auth, currentFlowId, onOpen, onNew, onClose }) {
  const [flows,      setFlows]      = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [renamingId, setRenamingId] = useState(null);
  const [renameVal,  setRenameVal]  = useState("");
  const [saving,     setSaving]     = useState(false);
  const [deleting,   setDeleting]   = useState(null);
  const renameRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiFetch("/flows", {}, auth?.token);
      setFlows(list || []);
    } catch {}
    setLoading(false);
  }, [auth?.token]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (renamingId) renameRef.current?.focus(); }, [renamingId]);

  const filtered = flows.filter(f => !search || f.name?.toLowerCase().includes(search.toLowerCase()));

  const startRename = (f, e) => {
    e.stopPropagation();
    setRenamingId(f.id);
    setRenameVal(f.name || "Untitled");
  };

  const commitRename = async (flowId) => {
    const name = renameVal.trim() || "Untitled";
    setSaving(true);
    try {
      const flow = flows.find(f => f.id === flowId);
      if (flow) {
        const detail = await apiFetch(`/flows/${flowId}`, {}, auth?.token);
        await apiFetch("/flows", {
          method: "POST",
          body: JSON.stringify({ id: flowId, name, nodes: detail.data?.nodes || [], edges: detail.data?.edges || [] }),
        }, auth?.token);
        setFlows(p => p.map(f => f.id === flowId ? { ...f, name } : f));
      }
    } catch {}
    setRenamingId(null);
    setSaving(false);
  };

  const deleteFlow = async (flowId, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this flow? This cannot be undone.")) return;
    setDeleting(flowId);
    try {
      await apiFetch(`/flows/${flowId}`, { method: "DELETE" }, auth?.token);
      setFlows(p => p.filter(f => f.id !== flowId));
    } catch {}
    setDeleting(null);
  };

  const timeAgo = (iso) => {
    if (!iso) return "";
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.round(diff / 60000);
    if (m < 1)  return "just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  };

  return (
    <div className="flows-modal-backdrop" onClick={onClose} style={{position:"fixed",inset:0,background:"var(--fc-modal-backdrop, rgba(4,4,14,.9))",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"'JetBrains Mono',monospace"}}>
      <div className="flows-modal-card" onClick={e=>e.stopPropagation()} style={{width:"min(700px,96vw)",height:"min(560px,88vh)",background:"var(--fc-modal-bg, #09091A)",border:"1px solid rgba(255,85,0,.18)",borderRadius:14,display:"flex",flexDirection:"column",overflow:"hidden",boxShadow:"0 0 80px rgba(255,85,0,.06)"}}>

        {/* Header */}
        <div style={{padding:"13px 18px",borderBottom:"1px solid rgba(255,255,255,.06)",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:32,height:32,background:"rgba(255,85,0,.1)",border:"1px solid rgba(255,85,0,.22)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}>
            <FolderOpen size={15} color="#FF5500"/>
          </div>
          <div>
            <div style={{color:"#FF5500",fontSize:13,fontWeight:700,letterSpacing:".06em"}}>MIS FLUJOS</div>
            <div style={{color:"#28284A",fontSize:9,marginTop:1}}>{flows.length} flujo{flows.length!==1?"s":""}</div>
          </div>
          <div style={{flex:1}}/>
          <button onClick={onNew} style={{display:"flex",alignItems:"center",gap:6,padding:"7px 14px",background:"rgba(255,85,0,.15)",border:"1px solid rgba(255,85,0,.35)",color:"#FF6622",borderRadius:7,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>
            <FilePlus size={12}/> Nuevo Flujo
          </button>
          <button onClick={onClose} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",color:"#505080",borderRadius:6,padding:"7px 10px",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center"}}>
            <X size={12}/>
          </button>
        </div>

        {/* Search */}
        <div style={{padding:"10px 18px",borderBottom:"1px solid rgba(255,255,255,.04)",flexShrink:0}}>
          <input
            className="flows-modal-search"
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar flujos..."
            style={{width:"100%",background:"var(--fc-input-bg, #07071B)",border:"1px solid var(--fc-input-border, rgba(255,255,255,.07))",borderRadius:7,padding:"7px 12px",color:"var(--fc-input-text, #9090C0)",fontSize:11,fontFamily:"inherit",outline:"none"}}/>
        </div>

        {/* Flow list */}
        <div style={{flex:1,overflowY:"auto",padding:"10px 12px",display:"flex",flexDirection:"column",gap:6}}>
          {loading && <div style={{color:"#282848",fontSize:10,textAlign:"center",paddingTop:32}}>Cargando...</div>}
          {!loading && filtered.length === 0 && (
            <div style={{textAlign:"center",paddingTop:40,color:"#1C1C38",display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
              <Folder size={28} style={{opacity:.3,color:"#FF5500"}}/>
              <div style={{fontSize:11,color:"#282848"}}>{search ? "Sin resultados" : "Sin flujos — crea el primero"}</div>
              {!search && <button onClick={onNew} style={{padding:"8px 18px",borderRadius:7,border:"1px solid rgba(255,85,0,.3)",background:"rgba(255,85,0,.1)",color:"#FF6622",cursor:"pointer",fontSize:11,fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}><FilePlus size={12}/> Crear Flujo</button>}
            </div>
          )}
          {filtered.map(flow => {
            const isCurrent = flow.id === currentFlowId;
            const isRenaming = renamingId === flow.id;
            return (
              <div key={flow.id}
                className="flow-list-row"
                onClick={() => { if (!isRenaming) { onOpen(flow.id); onClose(); } }}
                style={{display:"flex",alignItems:"center",gap:10,padding:"11px 14px",borderRadius:9,border:`1px solid ${isCurrent?"rgba(255,85,0,.35)":"rgba(255,255,255,.06)"}`,background:isCurrent?"rgba(255,85,0,.06)":"rgba(255,255,255,.025)",cursor:"pointer",transition:"all .12s"}}
                onMouseOver={e=>{if(!isCurrent)e.currentTarget.style.background="rgba(255,85,0,.04)";}}
                onMouseOut={e=>{if(!isCurrent)e.currentTarget.style.background="rgba(255,255,255,.025)";}}>

                <div style={{width:36,height:36,borderRadius:8,background:`rgba(255,85,0,${isCurrent?.14:.06})`,border:`1px solid rgba(255,85,0,${isCurrent?.3:.12})`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {flow.active
                    ? <Activity size={15} color="#FF5500"/>
                    : <Workflow size={15} color={isCurrent?"#FF7744":"#484870"}/>}
                </div>

                <div style={{flex:1,minWidth:0}}>
                  {isRenaming ? (
                    <div style={{display:"flex",alignItems:"center",gap:6}} onClick={e=>e.stopPropagation()}>
                      <input ref={renameRef} value={renameVal} onChange={e=>setRenameVal(e.target.value)}
                        onKeyDown={e=>{if(e.key==="Enter")commitRename(flow.id);if(e.key==="Escape")setRenamingId(null);}}
                        style={{background:"#0A0A20",border:"1px solid rgba(255,85,0,.4)",borderRadius:5,padding:"3px 8px",color:"#F0F0FF",fontSize:12,fontFamily:"inherit",outline:"none",flex:1}}/>
                      <button onClick={()=>commitRename(flow.id)} disabled={saving}
                        style={{background:"rgba(0,212,170,.1)",border:"1px solid rgba(0,212,170,.3)",color:"#00D4AA",borderRadius:4,padding:"3px 6px",cursor:"pointer",display:"flex",alignItems:"center"}}>
                        <Check size={10}/>
                      </button>
                      <button onClick={e=>{e.stopPropagation();setRenamingId(null);}}
                        style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",color:"#505080",borderRadius:4,padding:"3px 6px",cursor:"pointer",display:"flex",alignItems:"center"}}>
                        <X size={10}/>
                      </button>
                    </div>
                  ) : (
                    <div style={{color:isCurrent?"#F0C090":"#C0C8F0",fontSize:12,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>
                      {flow.name || "Untitled"}
                      {isCurrent && <span style={{color:"rgba(255,85,0,.6)",fontSize:9,marginLeft:8,fontWeight:400}}>current</span>}
                    </div>
                  )}
                  {!isRenaming && (
                    <div style={{display:"flex",alignItems:"center",gap:10,marginTop:3}}>
                      <span style={{color:"#343464",fontSize:8}}>{timeAgo(flow.updated_at)}</span>
                      {flow.active && <span style={{color:"rgba(0,212,170,.6)",fontSize:8,display:"flex",alignItems:"center",gap:3}}><Activity size={7}/> active</span>}
                      {flow.schedule?.cron && <span style={{color:"#484878",fontSize:8}}>{flow.schedule.cron}</span>}
                    </div>
                  )}
                </div>

                {!isRenaming && (
                  <div style={{display:"flex",gap:4,flexShrink:0}} onClick={e=>e.stopPropagation()}>
                    <button onClick={e=>startRename(flow,e)}
                      title="Rename"
                      style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",color:"#505080",borderRadius:5,padding:"5px 7px",cursor:"pointer",display:"flex",alignItems:"center"}}>
                      <Pencil size={10}/>
                    </button>
                    <button onClick={e=>deleteFlow(flow.id,e)}
                      disabled={deleting===flow.id}
                      title="Delete"
                      style={{background:"rgba(255,50,50,.06)",border:"1px solid rgba(255,50,50,.14)",color:"#FF5555",borderRadius:5,padding:"5px 7px",cursor:"pointer",display:"flex",alignItems:"center"}}>
                      <Trash2 size={10}/>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// EDITOR
// ════════════════════════════════════════════════════════════════════
const CFG_FIELDS = {
  trigger:    [{key:"cron",  label:"Cron",     val:"0 8 * * 1",              color:"#FF5500"},{key:"tz",label:"Timezone",val:"America/Mexico_City",color:"#FF5500"}],
  ai:         [{key:"provider_id",label:"Motor IA",val:"ai_openai",color:"#9B4DFF"},{key:"credential_name",label:"Credencial",val:"default",color:"#00D4AA"},{key:"model",label:"Modelo",val:"gpt-4o-mini",color:"#9B4DFF"},{key:"prompt",label:"Prompt",val:"Genera una respuesta util usando los datos de entrada.",color:"#CDD0F0",textarea:true},{key:"tokens",label:"Max Tokens",val:"1000",color:"#9B4DFF"},{key:"size",label:"Tamano imagen",val:"1024x1024",color:"#9B4DFF"}],
  http:       [{key:"url",   label:"URL",      val:"https://api.example.com", color:"#FF0099"}],
  condition:  [{key:"expr",  label:"Expr",     val:"input.status=='approved'",color:"#FFB800"}],
  code:       [{key:"script",label:"Script",   val:"modules/ideation.py",     color:"#00FF88"},{key:"fn",label:"Function",val:"generate_ideas",color:"#00FF88"}],
  delay:      [{key:"ms",    label:"Duration", val:"5000",                     color:"#7090FF"}],
  storage:    [{key:"table", label:"Table",    val:"content_queue",            color:"#40D0A0"}],
  content_bot:[{key:"provider_id",label:"Motor IA",val:"ai_openai",color:"#FF5500"},{key:"credential_name",label:"Credencial",val:"default",color:"#00D4AA"},{key:"model",label:"Modelo",val:"gpt-4o-mini",color:"#FF5500"},{key:"prompt",label:"Prompt",val:"Crea contenido listo para publicar.",color:"#CDD0F0",textarea:true},{key:"tokens",label:"Max Tokens",val:"1000",color:"#FF5500"},{key:"size",label:"Tamano imagen",val:"1024x1024",color:"#FF5500"},{key:"module",label:"Module",val:"modules/ideation.py",color:"#FF5500"}],
  debug:      [{key:"label",label:"Etiqueta",val:"debug",color:"#00FFCC"}],
};

const NODE_INSERT_OFFSET_X = 180;
const NODE_INSERT_OFFSET_Y = 80;

const defaultNodeConfig = (type, subtype) => {
  if (type === "trigger" && subtype === "Schedule") return { cron:"0 8 * * 1", tz:"America/Mexico_City" };
  if (type === "trigger" && subtype === "Manual") return {};
  if (type === "trigger" && subtype === "Webhook") return {};
  if (type === "ai") {
    const image = subtype === "Generate Image";
    return {
      provider_id:"ai_openai",
      credential_name:"default",
      model:defaultAiModel("ai_openai", image),
      prompt:image ? "Describe la imagen que quieres generar." : "Genera una respuesta util usando los datos de entrada.",
      tokens:"1000",
      ...(image ? { size:"1024x1024" } : {}),
    };
  }
  if (type === "content_bot") {
    const image = subtype === "Image Gen";
    const prompts = {
      "Ideas Bot":"Genera 10 ideas accionables para contenido.",
      "Copywriter":"Escribe copy persuasivo y listo para publicar.",
      "Image Gen":"Crea una imagen visualmente potente para esta idea.",
      "Analytics":"Resume metricas, hallazgos y siguientes pasos.",
    };
    return {
      provider_id:"ai_openai",
      credential_name:"default",
      model:defaultAiModel("ai_openai", image),
      prompt:prompts[subtype] || "Crea contenido listo para publicar.",
      tokens:"1000",
      module: subtype === "Analytics" ? "modules/analytics.py" : subtype === "Copywriter" ? "modules/copywriter.py" : "modules/ideation.py",
      ...(image ? { size:"1024x1024" } : {}),
    };
  }
  return {};
};

const aiPlanHasCredential = (credentialStatus, targetId) =>
  credentialNameList(credentialStatus, targetId).some(name => name !== "server_config");

const buildAiFlowPlan = (prompt, credentialStatus = {}) => {
  const text = (prompt || "").toLowerCase();
  const wantsImage = /imagen|image|foto|photo|reel|visual|post/.test(text);
  const wantsInstagram = /instagram|ig|reel|foto|photo/.test(text);
  const wantsTelegram = /telegram|mensaje|notifica|alerta|whats|whatsapp/.test(text);
  const wantsGmail = /gmail|email|correo/.test(text);
  const wantsSheets = /sheet|sheets|hoja|tabla|registro/.test(text);
  const providerMap = [
    ["ai_claude", /claude/],
    ["ai_gemini", /gemini|google/],
    ["ai_grok", /grok|xai/],
    ["ai_deepseek", /deepseek/],
    ["ai_kimi", /kimi|moonshot/],
    ["ai_openrouter", /openrouter/],
  ];
  const providerId = providerMap.find(([, re]) => re.test(text))?.[0] || "ai_openai";
  const connectors = [];
  if (wantsInstagram) connectors.push(["instagram", wantsImage ? "Post Photo" : "Get Profile"]);
  if (wantsGmail) connectors.push(["gmail", "Send Email"]);
  if (wantsSheets) connectors.push(["google_sheets", "Append Row"]);
  if (wantsTelegram || connectors.length === 0) connectors.push(["telegram", "Send Message"]);

  const nodeSpecs = [
    { key:"trigger", type:"trigger", subtype:"Manual", x:0, y:120, config:{} },
    { key:"ideas", type:"ai", subtype:"Generate Ideas", x:340, y:40, config:{ ...defaultNodeConfig("ai", "Generate Ideas"), provider_id:providerId, model:defaultAiModel(providerId), prompt:prompt || "Genera ideas y acciones para este flujo.", credential_name:"default" } },
    { key:"copy", type:"content_bot", subtype:wantsImage ? "Image Gen" : "Copywriter", x:340, y:230, config:{ ...defaultNodeConfig("content_bot", wantsImage ? "Image Gen" : "Copywriter"), provider_id:providerId, model:defaultAiModel(providerId, wantsImage), prompt:wantsImage ? "Genera un prompt visual listo para publicar." : "Escribe el mensaje final listo para enviar.", credential_name:"default" } },
    { key:"gate", type:"condition", subtype:"If / Else", x:690, y:135, config:{ expr:"input.approved == true" } },
    ...connectors.map(([connectorId, action], idx) => ({
      key:`conn-${connectorId}`,
      type:"connector",
      subtype:"Action",
      x:1030,
      y:idx ? 245 + idx * 155 : 90,
      config:{ connector_id:connectorId, action_id:action, credential_name:"default", params:{}, retry:{attempts:3, delay:2000} },
    })),
  ];
  const edgeSpecs = [
    { src:"trigger", sh:"out", tgt:"ideas", th:"in" },
    { src:"trigger", sh:"out", tgt:"copy", th:"in" },
    { src:"ideas", sh:"out", tgt:"gate", th:"in" },
    { src:"copy", sh:"out", tgt:"gate", th:"in" },
    ...connectors.map(([connectorId]) => ({ src:"gate", sh:"true", tgt:`conn-${connectorId}`, th:"in" })),
  ];
  const credentialTargets = [
    { id:providerId, label:CONNECTORS[providerId]?.name || providerId, type:"ai" },
    ...connectors.map(([id]) => ({ id, label:CONNECTORS[id]?.name || id, type:"connector" })),
  ];
  const missingCredentials = credentialTargets
    .filter(target => !aiPlanHasCredential(credentialStatus, target.id))
    .map(target => ({ ...target, name:"default" }));
  const steps = [
    "Crear un trigger manual para probar sin activar produccion.",
    `Usar ${CONNECTORS[providerId]?.name || providerId} para generar contenido.`,
    wantsImage ? "Agregar generacion de imagen/prompt visual." : "Agregar copy listo para enviar.",
    "Pasar por una condicion de aprobacion antes de publicar.",
    `Conectar salida con ${connectors.map(([id]) => CONNECTORS[id]?.name || id).join(", ")}.`,
  ];
  return { prompt, providerId, nodeSpecs, edgeSpecs, credentialTargets, missingCredentials, steps };
};

const materializeAiFlowPlan = (plan) => {
  const stamp = Date.now().toString(36);
  const keyToId = {};
  const nodes = (plan?.nodeSpecs || []).map((spec, idx) => {
    const id = `ai-${stamp}-${idx}`;
    keyToId[spec.key] = id;
    return { id, type:spec.type, subtype:spec.subtype, x:spec.x, y:spec.y, config:spec.config || {} };
  });
  const edges = (plan?.edgeSpecs || []).map((edge, idx) => ({
    id:`ai-e-${stamp}-${idx}`,
    src:keyToId[edge.src],
    sh:edge.sh,
    tgt:keyToId[edge.tgt],
    th:edge.th,
  })).filter(edge => edge.src && edge.tgt);
  return { nodes, edges };
};

function AIFlowOperatorPanel({ credentialStatus, onApply, onRunTest, onOpenCredentials, onClose }) {
  const [prompt, setPrompt] = useState("Crea un agente de contenido que genere ideas, prepare copy y lo envie por Telegram para revisar antes de publicar.");
  const [plan, setPlan] = useState(() => buildAiFlowPlan(prompt, credentialStatus));
  const [mode, setMode] = useState("append");
  const [message, setMessage] = useState("");
  const [aiFlowPermissions, setAiFlowPermissions] = useState({
    edit:true,
    execute:true,
    credentials:true,
    production:false,
  });
  useEffect(() => { setPlan(buildAiFlowPlan(prompt, credentialStatus)); }, [credentialStatus]);

  const togglePermission = key =>
    setAiFlowPermissions(prev => ({ ...prev, [key]: !prev[key] }));

  const generatePlan = () => {
    setPlan(buildAiFlowPlan(prompt, credentialStatus));
    setMessage("Plan generado. Revisalo antes de aplicar.");
  };

  const applyPlan = () => {
    if (!aiFlowPermissions.edit) {
      setMessage("Activa Editar flujo para permitir cambios en el canvas.");
      return;
    }
    onApply(plan, mode);
    setMessage("Cambios aplicados al flujo.");
  };

  const runTest = async () => {
    if (!aiFlowPermissions.execute) {
      setMessage("Activa Ejecutar prueba para disparar el flujo.");
      return;
    }
    if (!window.confirm("La IA va a ejecutar una prueba del flujo actual. Revisa credenciales y salidas antes de continuar.")) return;
    await onRunTest();
    setMessage("Ejecucion enviada.");
  };

  return (
    <div className="ai-flow-modal-backdrop" onClick={onClose} style={{position:"fixed",inset:0,background:"var(--fc-modal-backdrop)",backdropFilter:"blur(10px)",zIndex:1100,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"'JetBrains Mono',monospace"}}>
      <div className="ai-flow-modal-card" onClick={e=>e.stopPropagation()} style={{width:"min(980px,96vw)",maxHeight:"88vh",background:"var(--fc-modal-bg)",border:"1px solid var(--fc-modal-border)",borderRadius:14,boxShadow:"var(--fc-modal-shadow)",overflow:"hidden",display:"grid",gridTemplateColumns:"1.1fr .9fr"}}>
        <div style={{padding:22,borderRight:"1px solid var(--fc-border-soft)",display:"flex",flexDirection:"column",gap:14,minHeight:0}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:40,height:40,borderRadius:10,background:"rgba(155,77,255,.12)",border:"1px solid rgba(155,77,255,.25)",display:"flex",alignItems:"center",justifyContent:"center",color:"#9B4DFF"}}><Brain size={19}/></div>
            <div>
              <div style={{color:"#9B4DFF",fontSize:15,fontWeight:700,letterSpacing:".08em"}}>IA Flow</div>
              <div style={{color:"var(--fc-muted)",fontSize:10,marginTop:2}}>Diseña, ajusta y prueba flujos con permisos explicitos.</div>
            </div>
            <div style={{flex:1}}/>
            <button onClick={onClose} style={{background:"var(--fc-control-bg)",border:"1px solid var(--fc-control-border)",color:"var(--fc-muted)",borderRadius:7,padding:"8px 10px",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center"}}><X size={13}/></button>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            <label style={{color:"var(--fc-muted)",fontSize:10,letterSpacing:".12em"}}>INSTRUCCION</label>
            <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} rows={6}
              placeholder="Ej. Crea un flujo que genere ideas, escriba copy y mande un borrador por Telegram."
              style={{background:"var(--fc-input-bg)",border:"1px solid var(--fc-input-border)",color:"var(--fc-input-text)",borderRadius:9,padding:"12px 13px",fontFamily:"inherit",fontSize:12,lineHeight:1.55,resize:"vertical",outline:"none"}}/>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {[
              ["edit","Editar flujo"],
              ["execute","Ejecutar prueba"],
              ["credentials","Modificar credenciales"],
              ["production","Produccion"],
            ].map(([key,label])=>(
              <button key={key} onClick={()=>togglePermission(key)}
                style={{border:`1px solid ${aiFlowPermissions[key]?"rgba(0,212,170,.28)":"var(--fc-control-border)"}`,background:aiFlowPermissions[key]?"rgba(0,212,170,.08)":"var(--fc-control-bg)",color:aiFlowPermissions[key]?"#00D4AA":"var(--fc-muted)",borderRadius:8,padding:"9px 8px",fontSize:10,fontFamily:"inherit",cursor:"pointer",display:"flex",alignItems:"center",gap:6,justifyContent:"center"}}>
                {aiFlowPermissions[key] ? <CheckCircle size={12}/> : <Circle size={12}/>} {label}
              </button>
            ))}
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <button onClick={generatePlan} style={{border:"1px solid rgba(155,77,255,.32)",background:"rgba(155,77,255,.10)",color:"#B68CFF",borderRadius:9,padding:"11px 12px",cursor:"pointer",fontFamily:"inherit",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Brain size={14}/> Generar plan</button>
            <select value={mode} onChange={e=>setMode(e.target.value)}
              style={{background:"var(--fc-input-bg)",border:"1px solid var(--fc-input-border)",color:"var(--fc-input-text)",borderRadius:9,padding:"10px 12px",fontFamily:"inherit",outline:"none"}}>
              <option value="append">Agregar al flujo actual</option>
              <option value="replace">Reemplazar canvas</option>
            </select>
          </div>

          {message && <div style={{color:"#00D4AA",fontSize:10,background:"rgba(0,212,170,.07)",border:"1px solid rgba(0,212,170,.16)",borderRadius:8,padding:"9px 10px"}}>{message}</div>}

          <div style={{display:"flex",gap:10,marginTop:"auto"}}>
            <button onClick={applyPlan} disabled={!aiFlowPermissions.edit}
              style={{flex:1,border:"1px solid rgba(255,85,0,.38)",background:aiFlowPermissions.edit?"rgba(255,85,0,.16)":"var(--fc-control-bg)",color:aiFlowPermissions.edit?"#FF6622":"var(--fc-muted-soft)",borderRadius:9,padding:"12px",cursor:aiFlowPermissions.edit?"pointer":"not-allowed",fontFamily:"inherit",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Workflow size={14}/> Aplicar cambios</button>
            <button onClick={runTest} disabled={!aiFlowPermissions.execute}
              style={{flex:1,border:"1px solid rgba(112,144,255,.28)",background:aiFlowPermissions.execute?"rgba(112,144,255,.10)":"var(--fc-control-bg)",color:aiFlowPermissions.execute?"#AFC0FF":"var(--fc-muted-soft)",borderRadius:9,padding:"12px",cursor:aiFlowPermissions.execute?"pointer":"not-allowed",fontFamily:"inherit",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><Play size={14}/> Ejecutar prueba</button>
          </div>
        </div>

        <div style={{padding:22,display:"flex",flexDirection:"column",gap:14,minHeight:0}}>
          <div>
            <div style={{color:"#FF5500",fontSize:10,letterSpacing:".12em",marginBottom:8}}>PLAN PROPUESTO</div>
            <div style={{display:"flex",flexDirection:"column",gap:7}}>
              {plan.steps.map((step, idx)=>(
                <div key={idx} style={{display:"flex",gap:9,alignItems:"flex-start",background:"var(--fc-control-bg)",border:"1px solid var(--fc-control-border)",borderRadius:8,padding:"9px 10px"}}>
                  <span style={{color:"#FF5500",fontSize:10,width:16}}>{idx+1}</span>
                  <span style={{color:"var(--fc-text)",fontSize:11,lineHeight:1.45}}>{step}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{color:"#00D4AA",fontSize:10,letterSpacing:".12em",marginBottom:8}}>CREDENCIALES</div>
            {plan.missingCredentials.length ? (
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {plan.missingCredentials.map(item=>(
                  <div key={item.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10,border:"1px solid rgba(255,184,0,.18)",background:"rgba(255,184,0,.07)",borderRadius:8,padding:"9px 10px"}}>
                    <span style={{color:"#FFB800",fontSize:11}}>{item.label}</span>
                    <span style={{color:"#8C7440",fontSize:9}}>falta {item.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{color:"#00D4AA",fontSize:11,border:"1px solid rgba(0,212,170,.18)",background:"rgba(0,212,170,.07)",borderRadius:8,padding:"10px"}}>Todo lo requerido aparece conectado.</div>
            )}
          </div>

          <button onClick={onOpenCredentials} disabled={!aiFlowPermissions.credentials}
            style={{border:"1px solid rgba(0,212,170,.28)",background:aiFlowPermissions.credentials?"rgba(0,212,170,.09)":"var(--fc-control-bg)",color:aiFlowPermissions.credentials?"#00D4AA":"var(--fc-muted-soft)",borderRadius:9,padding:"11px 12px",cursor:aiFlowPermissions.credentials?"pointer":"not-allowed",fontFamily:"inherit",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            <Plug size={14}/> Abrir credenciales
          </button>

          <div style={{borderTop:"1px solid var(--fc-border-soft)",paddingTop:12,color:"var(--fc-muted)",fontSize:10,lineHeight:1.65}}>
            La IA puede preparar el flujo y abrir conectores, pero no ve ni imprime secretos. Para publicar en produccion, activa permisos de produccion y revisa cada nodo antes de ejecutar.
          </div>
        </div>
      </div>
    </div>
  );
}

function RunInspector({
  runs,
  currentRunId,
  runDetail,
  statusFilter,
  setStatusFilter,
  flowFilter,
  setFlowFilter,
  onRefresh,
  onLoad,
  onReplay,
}) {
  const [openNode,    setOpenNode]    = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareA,    setCompareA]    = useState(null);  // run id A
  const [compareB,    setCompareB]    = useState(null);  // run id B
  const [compareData, setCompareData] = useState(null);  // {a, b} detail objects

  useEffect(() => { setOpenNode(null); }, [currentRunId]);

  // Carga los detalles de ambas runs cuando están elegidas
  useEffect(() => {
    if (!compareA || !compareB) { setCompareData(null); return; }
    Promise.all([
      apiFetch(`/runs/${compareA}`).catch(()=>null),
      apiFetch(`/runs/${compareB}`).catch(()=>null),
    ]).then(([a,b]) => setCompareData(a&&b?{a,b}:null));
  }, [compareA, compareB]);
  const colorFor = status =>
    status === "failed" ? "#FF5555" :
    status === "running" ? "#FFB800" :
    status === "completed" ? "#00D4AA" : "#606090";
  const counts = runDetail?.node_status_counts || {};
  const nodes = runDetail?.nodes || [];
  const pill = (active, label, click, key = label) => (
    <button key={key} onClick={click} style={{border:"1px solid rgba(255,255,255,.06)",background:active?"rgba(255,85,0,.13)":"rgba(255,255,255,.025)",color:active?"#FF7744":"#4A4A78",borderRadius:4,padding:"4px 6px",fontSize:8,cursor:"pointer",fontFamily:"inherit"}}>
      {label}
    </button>
  );

  return (
    <div style={{borderTop:"1px solid rgba(255,255,255,.05)",paddingTop:10,display:"flex",flexDirection:"column",gap:8}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{color:"#FF5500",fontSize:9,letterSpacing:".12em"}}>EJECUCIONES</span>
        <div style={{display:"flex",gap:6,alignItems:"center"}}>
          <button onClick={()=>{setCompareMode(!compareMode);setCompareA(null);setCompareB(null);setCompareData(null);}}
            style={{background:compareMode?"rgba(112,144,255,.15)":"none",border:compareMode?"1px solid rgba(112,144,255,.3)":"none",
              color:compareMode?"#7090FF":"#383868",borderRadius:4,cursor:"pointer",fontSize:9,fontFamily:"inherit",padding:"2px 5px"}}>
            comparar
          </button>
          <button onClick={onRefresh} style={{background:"none",border:"none",color:"#383868",cursor:"pointer",fontSize:9,fontFamily:"inherit"}}>actualizar</button>
        </div>
      </div>

      {/* Panel de comparación */}
      {compareMode&&compareData&&(
        <div style={{background:"rgba(112,144,255,.04)",border:"1px solid rgba(112,144,255,.12)",borderRadius:7,padding:8,fontSize:8}}>
          <div style={{color:"#7090FF",fontSize:9,marginBottom:6,letterSpacing:".08em"}}>COMPARANDO EJECUCIONES</div>
          {["a","b"].map(key=>{
            const r=compareData[key];
            return(
              <div key={key} style={{marginBottom:6}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                  <span style={{color:"#9090C0",fontSize:8}}>{key.toUpperCase()}: {r.id?.slice(0,8)}</span>
                  <span style={{color:r.status==="failed"?"#FF5555":"#00D4AA",fontSize:8}}>{r.status}</span>
                </div>
                <div style={{display:"flex",gap:6}}>
                  {(r.nodes||[]).map(n=>(
                    <span key={n.node_id} style={{fontSize:7,padding:"2px 5px",borderRadius:3,
                      background:n.status==="failed"?"rgba(255,68,68,.15)":"rgba(0,212,170,.1)",
                      color:n.status==="failed"?"#FF7070":"#50C0A0",border:`1px solid ${n.status==="failed"?"rgba(255,68,68,.25)":"rgba(0,212,170,.2)"}`}}>
                      {n.node_id?.slice(0,5)} {n.duration_ms!=null?`${n.duration_ms}ms`:""}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
          {/* Diff de duración */}
          {(()=>{
            const da=compareData.a.node_duration_ms||0, db=compareData.b.node_duration_ms||0;
            const diff=db-da;
            return da>0&&db>0?(
              <div style={{color:diff>0?"#FF8080":"#50D090",fontSize:8,marginTop:4}}>
                Diferencia total: {diff>0?"+":""}{diff}ms ({diff>0?"B más lento":"B más rápido"})
              </div>
            ):null;
          })()}
        </div>
      )}

      {compareMode&&(
        <div style={{color:"#404070",fontSize:8,lineHeight:1.5}}>
          Selecciona dos ejecuciones abajo para comparar:&nbsp;
          {compareA&&<span style={{color:"#7090FF"}}>A={compareA.slice(0,6)}</span>}&nbsp;
          {compareB&&<span style={{color:"#FF8800"}}>B={compareB.slice(0,6)}</span>}
        </div>
      )}

      <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
        {pill(flowFilter==="current","actual",()=>setFlowFilter("current"),"flow-current")}
        {pill(flowFilter==="all","todos",()=>setFlowFilter("all"),"flow-all")}
        {[["all","todos"],["completed","completados"],["failed","fallidos"],["running","ejecutando"]].map(([v,l])=>pill(statusFilter===v,l,()=>setStatusFilter(v),`status-${v}`))}
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:150,overflowY:"auto",paddingRight:2}}>
        {runs.length===0&&<div style={{color:"#242448",fontSize:9,textAlign:"center",padding:"10px 0"}}>Sin ejecuciones</div>}
        {runs.map(run=>{
          const isA=compareA===run.id, isB=compareB===run.id;
          const isCurr=currentRunId===run.id;
          return(
            <div key={run.id} style={{display:"flex",gap:4,alignItems:"stretch"}}>
              <button onClick={()=>compareMode
                  ? (!compareA||isA?setCompareA(isA?null:run.id):!compareB||isB?setCompareB(isB?null:run.id):setCompareA(run.id))
                  : onLoad(run.id)}
                style={{flex:1,textAlign:"left",background:isA?"rgba(112,144,255,.1)":isB?"rgba(255,136,0,.1)":isCurr?"rgba(255,85,0,.07)":"rgba(255,255,255,.025)",
                  border:`1px solid ${isA?"rgba(112,144,255,.3)":isB?"rgba(255,136,0,.3)":isCurr?"rgba(255,85,0,.18)":"rgba(255,255,255,.05)"}`,
                  borderRadius:6,padding:"7px 8px",cursor:"pointer",fontFamily:"inherit"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
                  <span style={{color:colorFor(run.status),fontSize:9}}>{run.status}</span>
                  <span style={{color:"#343464",fontSize:8}}>{run.id.slice(0,8)}{isA?" [A]":isB?" [B]":""}</span>
                </div>
                <div style={{color:"#484878",fontSize:8,marginTop:3}}>{run.node_count} nodo{run.node_count===1?"":"s"} {run.failed_node_count?`- ${run.failed_node_count} fallido${run.failed_node_count===1?"":"s"}`:""}</div>
              </button>
            </div>
          );
        })}
      </div>

      {runDetail&&(
        <div style={{background:"rgba(255,255,255,.02)",border:"1px solid rgba(255,255,255,.055)",borderRadius:7,padding:8,display:"flex",flexDirection:"column",gap:7}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
            <div>
              <div style={{color:colorFor(runDetail.status),fontSize:10}}>{runDetail.status}</div>
              <div style={{color:"#343464",fontSize:8,marginTop:2}}>{runDetail.id.slice(0,8)} - {runDetail.flow_id || "direct"}</div>
            </div>
            <button onClick={()=>onReplay(runDetail.id)} style={{display:"flex",alignItems:"center",gap:4,background:"rgba(0,212,170,.08)",border:"1px solid rgba(0,212,170,.2)",color:"#00D4AA",borderRadius:5,padding:"5px 7px",cursor:"pointer",fontSize:8,fontFamily:"inherit"}}>
              <RotateCw size={9}/> Replay
            </button>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:4}}>
            {[
              ["ok", counts.completed || 0, "#00D4AA"],
              ["fail", counts.failed || 0, "#FF5555"],
              ["ms", runDetail.node_duration_ms || 0, "#7090FF"],
            ].map(([label,value,color])=>(
              <div key={label} style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.05)",borderRadius:5,padding:"5px 4px",textAlign:"center"}}>
                <div style={{color, fontSize:10}}>{value}</div>
                <div style={{color:"#303058",fontSize:7,marginTop:1}}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:5,maxHeight:250,overflowY:"auto"}}>
            {nodes.map(node=>{
              const open = openNode === node.node_id;
              return (
                <div key={node.node_id} style={{border:"1px solid rgba(255,255,255,.055)",borderRadius:6,background:"rgba(0,0,0,.1)",overflow:"hidden"}}>
                  <button onClick={()=>setOpenNode(open?null:node.node_id)} style={{width:"100%",background:"transparent",border:"none",padding:"7px 8px",cursor:"pointer",fontFamily:"inherit",textAlign:"left",display:"flex",alignItems:"center",gap:6}}>
                    <span style={{width:6,height:6,borderRadius:"50%",background:colorFor(node.status),boxShadow:`0 0 6px ${colorFor(node.status)}`}}/>
                    <span style={{color:"#A6AAD8",fontSize:8,flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{node.label || node.node_id}</span>
                    <span style={{color:"#343464",fontSize:7}}>{node.duration_ms!=null?`${node.duration_ms}ms`:""}</span>
                  </button>
                  {open&&(
                    <div style={{borderTop:"1px solid rgba(255,255,255,.04)",padding:"7px 8px",display:"flex",flexDirection:"column",gap:6}}>
                      <div>
                        <div style={{color:"#3A3A70",fontSize:7,marginBottom:3}}>input</div>
                        <pre style={{margin:0,maxHeight:80,overflow:"auto",whiteSpace:"pre-wrap",wordBreak:"break-word",color:"#9EA4D8",fontSize:7,lineHeight:1.45,fontFamily:"JetBrains Mono,monospace"}}>{jsonPreview(node.input || {}, 360)}</pre>
                      </div>
                      {node.output!=null&&(
                        <div>
                          <div style={{color:"#3A3A70",fontSize:7,marginBottom:3}}>output</div>
                          <pre style={{margin:0,maxHeight:100,overflow:"auto",whiteSpace:"pre-wrap",wordBreak:"break-word",color:"#CDD0F0",fontSize:7,lineHeight:1.45,fontFamily:"JetBrains Mono,monospace"}}>{jsonPreview(node.output, 360)}</pre>
                        </div>
                      )}
                      {node.error&&<div style={{color:"#FF8080",fontSize:8,lineHeight:1.45}}>{node.error}</div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function VersionsPanel({ versions, onRestore, onClose }) {
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(4,4,14,.82)",backdropFilter:"blur(8px)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"'JetBrains Mono',monospace"}}>
      <div style={{width:"min(420px,94vw)",maxHeight:"80vh",background:"#09091A",border:"1px solid rgba(112,144,255,.18)",borderRadius:12,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        <div style={{padding:"13px 16px",borderBottom:"1px solid rgba(112,144,255,.1)",display:"flex",alignItems:"center",gap:9}}>
          <History size={14} color="#7090FF"/>
          <div style={{color:"#7090FF",fontSize:12,fontWeight:700,letterSpacing:".08em"}}>FLOW VERSIONS</div>
          <div style={{flex:1}}/>
          <button onClick={onClose} style={{background:"rgba(255,255,255,.03)",border:"1px solid rgba(255,255,255,.07)",color:"#505080",borderRadius:6,padding:"6px 9px",cursor:"pointer",fontSize:10,fontFamily:"inherit"}}><X size={11}/></button>
        </div>
        <div style={{flex:1,minHeight:0,padding:12,display:"flex",flexDirection:"column",gap:7,overflowY:"auto"}}>
          {versions.length===0&&<div style={{color:"#282848",fontSize:10,textAlign:"center",padding:18}}>No saved versions</div>}
          {versions.map(v=>(
            <div key={v.version} style={{background:"rgba(255,255,255,.025)",border:"1px solid rgba(255,255,255,.06)",borderRadius:7,padding:10,display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:32,height:32,borderRadius:7,background:"rgba(255,85,0,.08)",border:"1px solid rgba(255,85,0,.18)",display:"flex",alignItems:"center",justifyContent:"center",color:"#FF7744",fontSize:11}}>v{v.version}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{color:"#CDD0F0",fontSize:10,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v.name || "Untitled"}</div>
                <div style={{color:"#404070",fontSize:8,marginTop:3}}>{v.node_count} nodes - {v.edge_count} edges</div>
              </div>
              <button onClick={()=>onRestore(v.version)} style={{background:"rgba(0,212,170,.08)",border:"1px solid rgba(0,212,170,.2)",color:"#00D4AA",borderRadius:5,padding:"6px 8px",cursor:"pointer",fontSize:9,fontFamily:"inherit"}}>Restore</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminUsersPanel({ auth, onClose }) {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creating,    setCreating]    = useState(false);
  const [deleting,    setDeleting]    = useState(null);
  const [err,         setErr]         = useState("");

  const load = useCallback(async () => {
    setLoading(true); setErr("");
    try {
      const list = await apiFetch("/auth/admin/users", {}, auth?.token);
      setUsers(list || []);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  }, [auth?.token]);

  useEffect(() => { load(); }, [load]);

  const createUser = async () => {
    if (!newUsername.trim()) return;
    setCreating(true); setErr("");
    try {
      await apiFetch("/auth/admin/users", {
        method: "POST",
        body: JSON.stringify({ username: newUsername.trim(), password: newPassword || undefined }),
      }, auth?.token);
      setNewUsername(""); setNewPassword("");
      await load();
    } catch (e) { setErr(e.message); }
    setCreating(false);
  };

  const deleteUser = async (userId) => {
    setDeleting(userId); setErr("");
    try {
      await apiFetch(`/auth/admin/users/${userId}`, { method: "DELETE" }, auth?.token);
      await load();
    } catch (e) { setErr(e.message); }
    setDeleting(null);
  };

  const inp = { background:"#07071B", border:"1px solid rgba(255,255,255,.09)", borderRadius:6, padding:"8px 10px", color:"#C0C8F0", fontSize:12, fontFamily:"inherit", outline:"none" };

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.72)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1100}} onClick={onClose}>
      <div style={{background:"#0C0C20",border:"1px solid rgba(112,144,255,.22)",borderRadius:14,width:520,maxHeight:"80vh",display:"flex",flexDirection:"column",overflow:"hidden"}} onClick={e=>e.stopPropagation()}>
        {/* Header */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 20px",borderBottom:"1px solid rgba(255,255,255,.06)",flexShrink:0}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <Users size={14} color="#7090FF"/>
            <span style={{color:"#7090FF",fontSize:13,fontWeight:700,letterSpacing:".06em"}}>GESTIÓN DE USUARIOS</span>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#505080",cursor:"pointer",display:"flex"}}><X size={14}/></button>
        </div>
        {/* Content */}
        <div style={{flex:1,minHeight:0,overflowY:"auto",padding:"16px 20px",display:"flex",flexDirection:"column",gap:14}}>
          {/* Create user */}
          <div style={{background:"rgba(112,144,255,.04)",border:"1px solid rgba(112,144,255,.12)",borderRadius:8,padding:14,display:"flex",flexDirection:"column",gap:10}}>
            <div style={{color:"#505080",fontSize:9,letterSpacing:".12em"}}>AGREGAR USUARIO</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <input type="text" value={newUsername} onChange={e=>setNewUsername(e.target.value)}
                placeholder="Usuario o correo" onKeyDown={e=>e.key==="Enter"&&createUser()}
                style={{...inp,flex:"1 1 160px"}}/>
              <input type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)}
                placeholder="Contraseña (opcional)" onKeyDown={e=>e.key==="Enter"&&createUser()}
                style={{...inp,flex:"1 1 140px"}}/>
              <button onClick={createUser} disabled={creating||!newUsername.trim()}
                style={{padding:"8px 16px",borderRadius:6,border:"none",background:"rgba(112,144,255,.22)",color:"#C0D0FF",fontSize:12,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,opacity:creating||!newUsername.trim()?0.45:1}}>
                <Plus size={12}/>{creating?"...":"Crear"}
              </button>
            </div>
            <div style={{color:"#404070",fontSize:9,lineHeight:1.5}}>
              Si no escribes contraseña se genera una aleatoria. El usuario puede entrar con Google si el correo coincide.
            </div>
          </div>
          {err && <div style={{color:"#FF5555",fontSize:11,padding:"7px 10px",background:"rgba(255,50,50,.08)",borderRadius:6,border:"1px solid rgba(255,50,50,.15)"}}>{err}</div>}
          {/* User list */}
          <div style={{color:"#404070",fontSize:9,letterSpacing:".12em"}}>{loading?"CARGANDO...":`${users.length} USUARIOS REGISTRADOS`}</div>
          {users.map(u=>(
            <div key={u.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 12px",borderRadius:7,border:"1px solid rgba(255,255,255,.06)",background:"rgba(255,255,255,.02)"}}>
              <div style={{display:"flex",flexDirection:"column",gap:4,minWidth:0}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <span style={{color:"#B0B8E0",fontSize:12,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:280}}>{u.username}</span>
                  {u.username===auth?.username&&<span style={{color:"#7090FF",fontSize:8,background:"rgba(112,144,255,.15)",padding:"2px 6px",borderRadius:4,flexShrink:0}}>TÚ</span>}
                </div>
                <div style={{display:"flex",gap:12}}>
                  <span style={{color:"#303060",fontSize:9}}>Creado: {u.created_at?.slice(0,10)||"—"}</span>
                  <span style={{color:u.last_login?"#00D4AA":"#303060",fontSize:9}}>
                    {u.last_login?`Último: ${u.last_login.slice(0,16).replace("T"," ")}`:"Nunca ha ingresado"}
                  </span>
                </div>
              </div>
              {u.username!==auth?.username&&(
                <button onClick={()=>deleteUser(u.id)} disabled={deleting===u.id}
                  style={{padding:"5px 8px",borderRadius:5,border:"1px solid rgba(255,50,50,.2)",background:"transparent",color:"#FF5555",cursor:"pointer",display:"flex",alignItems:"center",flexShrink:0,opacity:deleting===u.id?0.4:1}}>
                  <Trash2 size={12}/>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChangePasswordModal({ auth, onClose }) {
  const [cur,  setCur]  = useState("");
  const [next, setNext] = useState("");
  const [conf, setConf] = useState("");
  const [err,  setErr]  = useState("");
  const [ok,   setOk]   = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr("");
    if (next !== conf) { setErr("Las contraseñas no coinciden"); return; }
    if (next.length < 8) { setErr("Mínimo 8 caracteres"); return; }
    setBusy(true);
    try {
      const r = await fetch(`${API_BASE}/auth/password`, {
        method: "POST",
        headers: { "Content-Type":"application/json", Authorization:`Bearer ${auth.token}` },
        body: JSON.stringify({ current_password: cur, new_password: next }),
      });
      if (!r.ok) { const d = await r.json(); throw new Error(d.detail || "Error"); }
      setOk(true);
      setTimeout(onClose, 1500);
    } catch(e) { setErr(e.message); }
    finally { setBusy(false); }
  }

  const inp = { background:"#07071A", border:"1px solid rgba(255,255,255,.08)", borderRadius:6, padding:"8px 11px", color:"#C0C8F0", fontSize:12, fontFamily:"inherit", outline:"none", width:"100%" };
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1100}} onClick={onClose}>
      <div style={{background:"#0C0C20",border:"1px solid rgba(255,85,0,.25)",borderRadius:12,padding:24,width:320,display:"flex",flexDirection:"column",gap:14}} onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <span style={{color:"#FF5500",fontSize:13,fontWeight:700,letterSpacing:".06em"}}>CAMBIAR CONTRASEÑA</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#505080",cursor:"pointer",display:"flex"}}><X size={14}/></button>
        </div>
        {ok
          ? <div style={{color:"#00D4AA",fontSize:12,textAlign:"center",padding:"8px 0"}}>Contraseña actualizada</div>
          : <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:10}}>
              <input type="password" placeholder="Contraseña actual" value={cur} onChange={e=>setCur(e.target.value)} required style={inp}/>
              <input type="password" placeholder="Nueva contraseña (mín 8)" value={next} onChange={e=>setNext(e.target.value)} required style={inp}/>
              <input type="password" placeholder="Confirmar contraseña" value={conf} onChange={e=>setConf(e.target.value)} required style={inp}/>
              {err && <div style={{color:"#FF5555",fontSize:11}}>{err}</div>}
              <button type="submit" disabled={busy} style={{padding:"9px 0",borderRadius:7,border:"none",background:"rgba(255,85,0,.85)",color:"#fff",fontSize:12,fontFamily:"inherit",cursor:"pointer",opacity:busy?.6:1}}>
                {busy ? "Guardando..." : "Actualizar"}
              </button>
            </form>
        }
      </div>
    </div>
  );
}

function Editor({ auth, onLogout, theme = "dark", onThemeToggle }) {
  const isLightTheme = theme === "light";
  const [nodes,      setNodes]      = useState(D_NODES);
  const [edges,      setEdges]      = useState(D_EDGES);
  const [pan,        setPan]        = useState({x:60,y:40});
  const [zoom,       setZoom]       = useState(1);
  const [drag,       setDrag]       = useState(null);
  const [connect,    setConnect]    = useState(null);
  const [mouse,      setMouse]      = useState({x:0,y:0});
  const [sel,        setSel]        = useState(null);
  const [hoverEdgeId,setHoverEdgeId]= useState(null);
  const [lastNodeDrop,setLastNodeDrop]= useState(null);
  const [panning,    setPanning]    = useState(false);
  const [panBase,    setPanBase]    = useState(null);
  const [running,      setRunning]      = useState(new Set());
  const [done,         setDone]         = useState(new Set());
  const [failed,       setFailed]       = useState(new Set());
  const [errors,       setErrors]       = useState({});
  const [retrying,     setRetrying]     = useState(new Set());
  const [isDispatching,setIsDispatching]= useState(false);
  const [log,        setLog]        = useState([]);
  const [showSched,  setShowSched]  = useState(false);
  const [showCreds,  setShowCreds]  = useState(false);
  const [showAiFlow, setShowAiFlow] = useState(false);
  const [picker,     setPicker]     = useState(null);
  const [wsConnected,setWsConnected]= useState(false);
  const [currentRunId,setCurrentRunId] = useState(null);
  const [runDetail, setRunDetail] = useState(null);
  const [recentRuns, setRecentRuns] = useState([]);
  const [currentFlowId,setCurrentFlowId] = useState(`flow-${Date.now()}`);
  const [flowName,    setFlowName]    = useState("Untitled");
  const [editingName, setEditingName] = useState(false);
  const [showFlowsMgr,setShowFlowsMgr]= useState(false);
  const [showChangePw,   setShowChangePw]   = useState(false);
  const [showAdminUsers, setShowAdminUsers] = useState(false);
  const [savingFlow, setSavingFlow] = useState(false);
  const [activationBusy, setActivationBusy] = useState(false);
  const [flowActive, setFlowActive] = useState(false);
  const [nextRunAt, setNextRunAt] = useState(null);
  const [runStatusFilter, setRunStatusFilter] = useState("all");
  const [runFlowFilter, setRunFlowFilter] = useState("current");
  const [flowVersions, setFlowVersions] = useState([]);
  const [showVersions, setShowVersions] = useState(false);
  const [webhooks,     setWebhooks]     = useState([]);
  const [connectorCreds, setConnectorCreds] = useState([]);
  const [aiProviderCreds, setAiProviderCreds] = useState([]);
  const [credentialStatus, setCredentialStatus] = useState({});
  const [openSections,   setOpenSections]   = useState(()=>new Set(["trigger","conn_social"]));
  const [openMenu,       setOpenMenu]       = useState(null);
  const [userMenuOpen,   setUserMenuOpen]   = useState(false);
  const svgRef   = useRef(null);
  const logRef   = useRef(null);
  const wsRef    = useRef(null);
  const importRef = useRef(null);
  const clientId = useRef(`fc-${Math.random().toString(36).slice(2)}`);

  const credentialStatusMap = useCallback((list) => {
    const map = {};
    (list || []).forEach(c => {
      if (!map[c.connector_id]) map[c.connector_id] = [];
      map[c.connector_id].push(c.name);
    });
    return map;
  }, []);

  const loadCredentialStatus = useCallback(async () => {
    if (!auth?.token) { setCredentialStatus({}); return; }
    try {
      const list = await apiFetch("/credentials", {}, auth.token);
      const map = credentialStatusMap(list);
      setCredentialStatus(map);
      return map;
    } catch {
      setCredentialStatus({});
      return {};
    }
  }, [auth?.token, credentialStatusMap]);

  useEffect(() => { loadCredentialStatus(); }, [loadCredentialStatus]);

  // ── WebSocket connection ────────────────────────────────────────────────────
  useEffect(() => {
    const WS_URL = API_BASE.replace(/^http/, "ws");
    let reconnectTimer = null;

    const connect = () => {
      try {
        const ws = new WebSocket(`${WS_URL}/ws/${clientId.current}`);
        wsRef.current = ws;

        ws.onopen = () => {
          setWsConnected(true);
          ws.send(JSON.stringify({ type:"auth", token: auth?.token }));
        };

        ws.onmessage = (e) => {
          try {
            const msg = JSON.parse(e.data);
            handleWsEvent(msg);
          } catch {}
        };

        ws.onclose = () => {
          setWsConnected(false);
          reconnectTimer = setTimeout(connect, 3000);
        };

        ws.onerror = () => ws.close();
      } catch {}
    };

    connect();
    return () => {
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.token]);

  const fetchWebhooks = useCallback(async () => {
    if (!auth?.token) return;
    try { setWebhooks(await apiFetch("/webhooks", {}, auth.token)); } catch {}
  }, [auth?.token]);

  useEffect(() => { fetchWebhooks(); }, [fetchWebhooks]);

  const loadRuns = useCallback(async () => {
    if (!auth?.token) return;
    try {
      const params = new URLSearchParams({ limit: "30" });
      if (runFlowFilter === "current") params.set("flow_id", currentFlowId);
      if (runStatusFilter !== "all") params.set("status", runStatusFilter);
      const rows = await apiFetch(`/runs?${params.toString()}`, {}, auth.token);
      setRecentRuns(rows || []);
    } catch {}
  }, [auth?.token, currentFlowId, runFlowFilter, runStatusFilter]);

  const loadRunDetail = useCallback(async (runId) => {
    if (!auth?.token || !runId) return;
    try {
      const detail = await apiFetch(`/runs/${runId}`, {}, auth.token);
      setRunDetail(detail);
      setCurrentRunId(detail.id);
    } catch {}
  }, [auth?.token]);

  const pushLog = useCallback((msg, c="#FF5500") => {
    setLog(p => [...p, { msg, c, t: new Date().toLocaleTimeString() }]);
  }, []);

  const saveFlow = useCallback(async (nextNodes = nodes, nextEdges = edges, opts = {}) => {
    setSavingFlow(true);
    try {
      const positionedNodes = normalizeFlowNodes(nextNodes);
      const saved = await apiFetch("/flows", {
        method: "POST",
        body: JSON.stringify({ id: currentFlowId, name: flowName || "Untitled", nodes: positionedNodes, edges: nextEdges }),
      }, auth?.token);
      if (!opts.quiet) pushLog("flow saved", "#00D4AA");
      return saved;
    } finally {
      setSavingFlow(false);
    }
  }, [auth?.token, currentFlowId, edges, flowName, nodes, pushLog]);

  const setFlowActivation = useCallback(async (active, nextNodes = nodes, opts = {}) => {
    setActivationBusy(true);
    try {
      if (!opts.skipSave) {
        await saveFlow(nextNodes, edges, { quiet: true });
      }
      const result = await apiFetch(`/flows/${currentFlowId}/activation`, {
        method: "POST",
        body: JSON.stringify({ active }),
      }, auth?.token);
      setFlowActive(Boolean(result.active));
      setNextRunAt(result.next_run_at || null);
      pushLog(result.active ? `schedule active: next run ${result.next_run_at}` : "schedule deactivated", result.active ? "#00D4AA" : "#606090");
      return result;
    } catch (e) {
      pushLog(`schedule: ${e.message}`, "#FF4444");
      throw e;
    } finally {
      setActivationBusy(false);
    }
  }, [auth?.token, currentFlowId, edges, nodes, pushLog, saveFlow]);

  const applyFlowFromServer = useCallback((flow) => {
    const data = flow?.data || flow || {};
    setCurrentFlowId(flow?.id || data.id || `flow-${Date.now()}`);
    setFlowName(flow?.name || data.name || "Untitled");
    setNodes(normalizeFlowNodes(Array.isArray(data.nodes) ? data.nodes : []));
    setEdges(Array.isArray(data.edges) ? data.edges : []);
    setFlowActive(Boolean(flow?.active));
    setNextRunAt(flow?.next_run_at || null);
    setRunDetail(null);
    setRecentRuns([]);
    setDone(new Set());
    setRunning(new Set());
    setFailed(new Set());
    setErrors({});
    setRetrying(new Set());
    setLog([]);
    setLastNodeDrop(null);
  }, []);

  const exportFlow = useCallback(async () => {
    try {
      await saveFlow(nodes, edges, { quiet: true });
      const doc = await apiFetch(`/flows/${currentFlowId}/export`, {}, auth?.token);
      const blob = new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${currentFlowId}.flowcraft.json`;
      a.click();
      URL.revokeObjectURL(url);
      pushLog("flow exported", "#00D4AA");
    } catch (e) {
      pushLog(`export: ${e.message}`, "#FF4444");
    }
  }, [auth?.token, currentFlowId, edges, nodes, pushLog, saveFlow]);

  const importFlowFile = useCallback(async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const doc = JSON.parse(await file.text());
      const result = await apiFetch("/flows/import", {
        method: "POST",
        body: JSON.stringify(doc),
      }, auth?.token);
      applyFlowFromServer(result.flow);
      pushLog(`flow imported: ${result.id}`, "#00D4AA");
    } catch (e) {
      pushLog(`import: ${e.message}`, "#FF4444");
    } finally {
      event.target.value = "";
    }
  }, [applyFlowFromServer, auth?.token, pushLog]);

  const loadVersions = useCallback(async () => {
    try {
      const rows = await apiFetch(`/flows/${currentFlowId}/versions`, {}, auth?.token);
      setFlowVersions(rows || []);
      setShowVersions(true);
    } catch (e) {
      pushLog(`versions: ${e.message}`, "#FF4444");
    }
  }, [auth?.token, currentFlowId, pushLog]);

  const restoreVersion = useCallback(async (version) => {
    try {
      const result = await apiFetch(`/flows/${currentFlowId}/versions/${version}/restore`, { method: "POST" }, auth?.token);
      applyFlowFromServer(result.flow);
      setShowVersions(false);
      pushLog(`restored v${version} as v${result.version}`, "#00D4AA");
    } catch (e) {
      pushLog(`restore: ${e.message}`, "#FF4444");
    }
  }, [applyFlowFromServer, auth?.token, currentFlowId, pushLog]);

  const openFlow = useCallback(async (flowId) => {
    try {
      const flow = await apiFetch(`/flows/${flowId}`, {}, auth?.token);
      applyFlowFromServer(flow);
      pushLog(`opened: ${flow.name || flowId}`, "#00D4AA");
      loadRuns();
    } catch(e) {
      pushLog(`open flow: ${e.message}`, "#FF4444");
    }
  }, [applyFlowFromServer, auth?.token, loadRuns, pushLog]);

  const newFlow = useCallback(() => {
    const id = `flow-${Date.now()}`;
    setCurrentFlowId(id);
    setFlowName("Untitled");
    setNodes([]);
    setEdges([]);
    setFlowActive(false);
    setNextRunAt(null);
    setRunDetail(null);
    setRecentRuns([]);
    setDone(new Set());
    setRunning(new Set());
    setFailed(new Set());
    setErrors({});
    setRetrying(new Set());
    setLog([]);
    setShowFlowsMgr(false);
    setLastNodeDrop(null);
    pushLog("new flow", "#FF5500");
  }, [pushLog]);

  const applyAiFlowPlan = useCallback((plan, mode = "append") => {
    const materialized = materializeAiFlowPlan(plan);
    if (!materialized.nodes.length) return;
    const positionedNodes = normalizeFlowNodes(materialized.nodes);
    if (mode === "replace") {
      setNodes(positionedNodes);
      setEdges(materialized.edges);
    } else {
      setNodes(p => [...p, ...positionedNodes]);
      setEdges(p => [...p, ...materialized.edges]);
    }
    setSel(positionedNodes[0]?.id || null);
    setShowAiFlow(false);
    setLastNodeDrop(null);
    pushLog(`IA Flow: ${mode === "replace" ? "flujo reemplazado" : "nodos agregados"}`, "#9B4DFF");
  }, [pushLog]);

  const fitToScreen = useCallback(() => {
    const fitNodes = validCanvasNodes(nodes);
    if (!fitNodes.length) { setZoom(1); setPan({x:60,y:40}); return; }
    const svgEl = svgRef.current;
    const rect  = svgEl?.getBoundingClientRect();
    const vw = (rect?.width  || 900);
    const vh = (rect?.height || 600) - 88; // 74 log + 14 margen
    const minX = Math.min(...fitNodes.map(n=>n.x));
    const maxX = Math.max(...fitNodes.map(n=>n.x+NODE_W));
    const minY = Math.min(...fitNodes.map(n=>n.y));
    const maxY = Math.max(...fitNodes.map(n=>n.y+getNodeH(n.type)));
    const pad  = 60;
    const fw = Math.max(maxX-minX+pad*2, 1), fh = Math.max(maxY-minY+pad*2, 1);
    const newZoom = Math.min(vw/fw, vh/fh, 2.2, 1.2);   // cap a 1.2 para que quede legible
    if (!Number.isFinite(newZoom)) { setZoom(1); setPan({x:60,y:40}); return; }
    setZoom(newZoom);
    setPan({
      x: (vw - fw*newZoom)/2 - (minX-pad)*newZoom,
      y: (vh - fh*newZoom)/2 - (minY-pad)*newZoom + 58, // 58 = toolbar
    });
  }, [nodes]);

  const replayRun = useCallback(async (runId) => {
    if (!auth?.token || !runId) return;
    try {
      const result = await apiFetch(`/runs/${runId}/replay`, { method: "POST" }, auth.token);
      setCurrentRunId(result.run_id);
      setRunDetail(null);
      pushLog(`replay ${runId.slice(0,8)} -> ${result.run_id.slice(0,8)}`, "#00D4AA");
      loadRuns();
    } catch (e) {
      pushLog(`replay: ${e.message}`, "#FF4444");
    }
  }, [auth?.token, loadRuns, pushLog]);

  useEffect(() => {
    loadRuns();
  }, [loadRuns]);

  const handleWsEvent = useCallback((msg) => {
    const push = (text, c) =>
      setLog(p => [...p, { msg: text, c, t: new Date().toLocaleTimeString() }]);

    if (msg.type === "node_start") {
      setRunning(p => new Set([...p, msg.node_id]));
      push(`[${msg.label || msg.node_id}] executing`, "#FFB800");
    }
    if (msg.type === "node_done") {
      setRunning(p => { const s=new Set(p); s.delete(msg.node_id); return s; });
      setDone(p => new Set([...p, msg.node_id]));
    }
    if (msg.type === "node_error") {
      setRunning(p  => { const s=new Set(p); s.delete(msg.node_id); return s; });
      setFailed(p   => new Set([...p, msg.node_id]));
      setErrors(p   => ({...p, [msg.node_id]: msg.error}));
      push(`[${msg.node_id}] error: ${msg.error}`, "#FF4444");
    }
    if (msg.type === "completed") {
      setIsDispatching(false);
      push("flow completed", "#00FF88");
      loadRunDetail(msg.run_id);
      loadRuns();
    }
    if (msg.type === "error") {
      setIsDispatching(false);
      push(`flow error: ${msg.message}`, "#FF4444");
      loadRunDetail(msg.run_id);
      loadRuns();
    }
  }, [loadRunDetail, loadRuns]);

  const s2c = useCallback((ex,ey)=>{
    const r=svgRef.current?.getBoundingClientRect();
    if(!r)return{x:ex,y:ey};
    return{x:(ex-r.left-pan.x)/zoom,y:(ey-r.top-pan.y)/zoom};
  },[pan,zoom]);

  const nextNodePosition = useCallback(() => {
    const r = svgRef.current?.getBoundingClientRect();
    const center = s2c((r?.left || 0) + (r?.width || 900) / 2, (r?.top || 0) + (r?.height || 560) / 2);
    const base = lastNodeDrop || { x:center.x - NODE_W / 2, y:center.y - 55 };
    const occupied = new Set(nodes.map(n => `${Math.round(n.x / 20)}:${Math.round(n.y / 20)}`));
    let candidate = {
      x: base.x + (lastNodeDrop ? NODE_INSERT_OFFSET_X : 0),
      y: base.y + (lastNodeDrop ? 0 : 0),
    };
    let guard = 0;
    while (occupied.has(`${Math.round(candidate.x / 20)}:${Math.round(candidate.y / 20)}`) && guard < 12) {
      candidate = {
        x: candidate.x + NODE_INSERT_OFFSET_X,
        y: candidate.y + (guard % 2 ? NODE_INSERT_OFFSET_Y : 0),
      };
      guard += 1;
    }
    setLastNodeDrop(candidate);
    return candidate;
  }, [lastNodeDrop, nodes, s2c]);

  const onMove = useCallback((e)=>{
    const c=s2c(e.clientX,e.clientY); setMouse(c);
    if(drag) setNodes(p=>p.map(n=>n.id===drag.id?{...n,x:c.x-drag.ox,y:c.y-drag.oy}:n));
    if(panning&&panBase) setPan({x:panBase.px+(e.clientX-panBase.mx),y:panBase.py+(e.clientY-panBase.my)});
  },[drag,panning,panBase,s2c]);

  const onUp = useCallback(()=>{setDrag(null);setPanning(false);setPanBase(null);},[]);

  useEffect(()=>{
    const el=svgRef.current;
    const fn=e=>{e.preventDefault();setZoom(z=>Math.min(Math.max(z*(e.deltaY>0?.88:1.14),.2),3));};
    if(el){el.addEventListener('wheel',fn,{passive:false});return()=>el.removeEventListener('wheel',fn);}
  },[]);

  const onCanvasMD=e=>{
    if(e.target===svgRef.current||e.target.dataset.bg){
      setPanning(true);setPanBase({mx:e.clientX,my:e.clientY,px:pan.x,py:pan.y});
      setSel(null);setConnect(null);setPicker(null);
    }
  };
  const onNodeMD=(e,node)=>{
    e.stopPropagation();setSel(node.id);
    const c=s2c(e.clientX,e.clientY);
    setDrag({id:node.id,ox:c.x-node.x,oy:c.y-node.y});
  };
  const onHandle=(e,nodeId,handle,isOut)=>{
    e.stopPropagation();
    if(!connect){
      if(!isOut)return;
      const node=nodes.find(n=>n.id===nodeId),pos=getHandlePos(node,handle,true);
      setConnect({id:nodeId,handle,isOut:true,x:pos.x,y:pos.y});
    } else {
      if(connect.isOut===isOut||connect.id===nodeId){setConnect(null);return;}
      const src=connect.isOut?connect.id:nodeId,sh=connect.isOut?connect.handle:handle;
      const tgt=connect.isOut?nodeId:connect.id,th=connect.isOut?handle:connect.handle;
      setEdges(p=>[...p,{id:`e${Date.now()}`,src,sh,tgt,th}]);
      setConnect(null);
    }
  };

  const addNode=(type,subtype)=>{
    if(type==="connector") {
      // Show picker at center of viewport
      const r=svgRef.current?.getBoundingClientRect();
      setPicker({x:(r?.left||0)+200,y:(r?.top||0)+120});
      return;
    }
    const pos = nextNodePosition();
    setNodes(p=>[...p,{id:`n${Date.now()}`,type,subtype,x:pos.x,y:pos.y,config:defaultNodeConfig(type, subtype)}]);
  };

  const addConnectorNode=(connectorId, actionId)=>{
    setPicker(null);
    const def=CONNECTORS[connectorId];
    if (!def) return;
    const action = actionId || def.actions[0];
    const pos = nextNodePosition();
    setNodes(p=>[...p,{
      id:`n${Date.now()}`,type:"connector",subtype:"Action",
      x:pos.x,y:pos.y,
      config:{
        connector_id:connectorId,
        action_id:action,
        credential_name:"default",
        params:{},
        retry:{attempts:3,delay:2000},
      }
    }]);
  };

  const delNode = useCallback((id)=>{
    setNodes(p=>p.filter(n=>n.id!==id));
    setEdges(p=>p.filter(e=>e.src!==id&&e.tgt!==id));
    setSel(null);
  },[]);

  const resetFlow = useCallback(()=>{
    setNodes(D_NODES);
    setEdges(D_EDGES);
    setDone(new Set());
    setRunning(new Set());
    setFailed(new Set());
    setErrors({});
    setRetrying(new Set());
    setLog([]);
    setSel(null);
    setConnect(null);
    setLastNodeDrop(null);
    setRunDetail(null);
    setFlowActive(false);
    setNextRunAt(null);
  },[]);

  useEffect(() => {
    if (!openMenu && !userMenuOpen) return;
    const close = () => { setOpenMenu(null); setUserMenuOpen(false); };
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [openMenu, userMenuOpen]);

  useEffect(() => {
    const onKey = (e) => {
      if (isEditableTarget(e.target)) return;
      if (e.key === "Escape") {
        if (userMenuOpen) { e.preventDefault(); setUserMenuOpen(false); return; }
        if (openMenu) { e.preventDefault(); setOpenMenu(null); return; }
        if (showCreds) { e.preventDefault(); setShowCreds(false); return; }
        if (showSched) { e.preventDefault(); setShowSched(false); return; }
        if (showAiFlow) { e.preventDefault(); setShowAiFlow(false); return; }
        if (showVersions) { e.preventDefault(); setShowVersions(false); return; }
        if (showFlowsMgr) { e.preventDefault(); setShowFlowsMgr(false); return; }
        if (showChangePw)   { e.preventDefault(); setShowChangePw(false); return; }
        if (showAdminUsers) { e.preventDefault(); setShowAdminUsers(false); return; }
        if (picker) { e.preventDefault(); setPicker(null); return; }
        if (connect) { e.preventDefault(); setConnect(null); return; }
        if (runDetail) { e.preventDefault(); setRunDetail(null); return; }
        if (sel) { e.preventDefault(); setSel(null); }
      }
      if (e.key === "Delete" && sel) {
        e.preventDefault();
        delNode(sel);
      }
      if (e.key === "Backspace" && sel) {
        e.preventDefault();
        delNode(sel);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [connect, delNode, openMenu, picker, runDetail, sel, showAdminUsers, showAiFlow, showChangePw, showCreds, showFlowsMgr, showSched, showVersions, userMenuOpen]);

  // Manual retry — re-runs just the failed node
  const manualRetry = (id) => {
    // Solo limpia el estado visual del nodo (rojo → neutral).
    // Para re-ejecutar de verdad usa "Replay" en el panel de ejecuciones.
    const node = nodes.find(n => n.id === id);
    if (!node) return;
    setFailed(p   => { const s = new Set(p); s.delete(id); return s; });
    setRetrying(p => { const s = new Set(p); s.delete(id); return s; });
    setErrors(p   => { const n = {...p}; delete n[id]; return n; });
    setLog(p => [...p, {
      msg: `[${node.config?.action_id || node.subtype}] error descartado — usa Replay para re-ejecutar`,
      c: "#888888", t: new Date().toLocaleTimeString()
    }]);
  };

  // ── Pre-run validation ────────────────────────────────────────────────────
  const getIsolatedNodes = useCallback(() => {
    if (nodes.length <= 1) return [];
    const connected = new Set(edges.flatMap(e => [e.src, e.tgt]));
    return nodes.filter(n => !connected.has(n.id));
  }, [edges, nodes]);

  const validateFlow = (status = credentialStatus) => {
    const warnings = [];
    const isolated = getIsolatedNodes();
    if (isolated.length)
      warnings.push(`${isolated.length} isolated node(s): ${isolated.map(n => n.subtype || n.type).join(", ")}`);
    nodes.forEach(n => {
      if (n.type === "connector") {
        if (!n.config?.connector_id || !n.config?.action_id) {
          warnings.push(`Connector node "${n.subtype || "Connector"}" missing connector or action`);
        } else {
          const credName = n.config?.credential_name || "default";
          if (!credentialExists(status, n.config.connector_id, credName))
            warnings.push(`Connector node "${n.subtype || "Connector"}" usa credencial no guardada: ${n.config.connector_id}/${credName}`);
        }
      }
      if (n.type === "ai" || (n.type === "content_bot" && (n.config?.provider_id || n.subtype === "Image Gen"))) {
        const providerId = n.config?.provider_id || "ai_openai";
        const credName = n.config?.credential_name || "default";
        if (!credentialExists(status, providerId, credName))
          warnings.push(`AI node "${n.subtype || "IA"}" usa credencial no guardada: ${providerId}/${credName}`);
      }
      if (n.type === "http" && !n.config?.url)
        warnings.push(`HTTP node has no URL configured`);
    });
    return warnings;
  };

  // ── Run flow — tries real backend, falls back to simulation ────────────────
  const runFlow = async () => {
    if (isDispatching) return;   // evita doble-clic mientras ya hay un run activo
    setIsDispatching(true);
    setDone(new Set()); setRunning(new Set()); setFailed(new Set());
    setErrors({}); setRetrying(new Set()); setLog([]); setRunDetail(null);
    const push = (msg, c="#FF5500") =>
      setLog(p => [...p, { msg, c, t: new Date().toLocaleTimeString() }]);
    const isolatedNodes = getIsolatedNodes();
    if (isolatedNodes.length) {
      const names = isolatedNodes.map(n => n.subtype || n.type).join(", ");
      if (!window.confirm("Este flujo tiene nodos aislados que no se ejecutaran como parte de la cadena: " + names + ". ¿Deseas ejecutarlo de todos modos?")) {
        push("execution cancelled: isolated nodes need review", "#FFB800");
        return;
      }
    }
    const latestCredentialStatus = await loadCredentialStatus();
    const validationWarnings = validateFlow(latestCredentialStatus || credentialStatus);
    const missingCredentialWarnings = validationWarnings.filter(w => w.includes("credencial no guardada"));
    if (missingCredentialWarnings.length) {
      missingCredentialWarnings.forEach(w => push(`warning: ${w}`, "#FFB800"));
      push("execution cancelled: missing credentials", "#FF5555");
      setShowCreds(true);
      return;
    }
    validationWarnings.forEach(w => push(`warning: ${w}`, "#FFB800"));
    push("flow started", "#FFB800");

    // ── Real backend ─────────────────────────────────────────────────────────
    if (wsConnected) {
      try {
        await saveFlow(nodes, edges, { quiet: true });
        const result = await apiFetch(`/flows/${currentFlowId}/run`, { method: "POST" }, auth?.token);
        setCurrentRunId(result.run_id);
        loadRuns();
        push(`run ${result.run_id.slice(0,8)}... dispatched`, "#00D4AA");
        return; // WS events handle visuals from here
      } catch (e) {
        setIsDispatching(false);
        push(`backend: ${e.message} — simulation mode`, "#FFB800");
      }
    } else {
      push("backend offline — visual simulation", "#383868");
    }

    // ── Simulation fallback ──────────────────────────────────────────────────
    const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));
    const roots   = nodes.filter(n => !edges.some(e => e.tgt === n.id)).map(n => n.id);
    const visited = new Set(); const seq = [];
    const walk = (id) => {
      if (visited.has(id) || !nodeMap[id]) return;
      visited.add(id); seq.push(id);
      edges.filter(e => e.src === id).forEach(e => walk(e.tgt));
    };
    roots.forEach(walk);

    const simulateNode = (id, offset) => {
      const node = nodeMap[id]; if (!node) return;
      const def  = NODE_TYPES[node.type];
      const color = node.type === "connector"
        ? (CONNECTORS[node.config?.connector_id]?.color || "#00D4AA")
        : (def?.color || "#FF5500");
      const retryCfg = node.config?.retry || { attempts: 1, delay: 1000 };
      const willFail = node.type === "connector" && Math.random() < 0.25;
      const label    = node.type === "connector"
        ? `${CONNECTORS[node.config?.connector_id]?.name || "connector"} / ${node.config?.action_id || ""}`
        : (node.subtype || node.type);

      const attempt = (n) => {
        setTimeout(() => {
          if (n === 1) { setRunning(p => new Set([...p, id])); push(`[${label}] executing`, color); }
          setTimeout(() => {
            const last = n >= retryCfg.attempts;
            if (willFail && last) {
              setRunning(p => { const s=new Set(p); s.delete(id); return s; });
              setRetrying(p => { const s=new Set(p); s.delete(id); return s; });
              setFailed(p => new Set([...p, id]));
              const err = "API error 429: rate limit exceeded";
              setErrors(p => ({...p, [id]: err}));
              push(`[${label}] failed after ${n} attempt${n>1?"s":""}: ${err}`, "#FF4444");
            } else if (willFail) {
              setRunning(p => { const s=new Set(p); s.delete(id); return s; });
              setFailed(p  => new Set([...p, id]));
              setErrors(p  => ({...p, [id]: "Connection timeout"}));
              const backoff = Math.min(retryCfg.delay * Math.pow(2, n-1), 3000);
              push(`[${label}] attempt ${n} failed — retrying in ${(backoff/1000).toFixed(1)}s`, "#FF8844");
              setTimeout(() => {
                setFailed(p  => { const s=new Set(p); s.delete(id); return s; });
                setRetrying(p => new Set([...p, id]));
                setErrors(p  => ({...p, [id]: `Retrying... (${n+1}/${retryCfg.attempts})`}));
                attempt(n+1);
              }, backoff);
            } else {
              setRunning(p  => { const s=new Set(p); s.delete(id); return s; });
              setRetrying(p => { const s=new Set(p); s.delete(id); return s; });
              setFailed(p   => { const s=new Set(p); s.delete(id); return s; });
              setDone(p     => new Set([...p, id]));
              setErrors(p   => { const nx={...p}; delete nx[id]; return nx; });
              if (n > 1) push(`[${label}] retry ${n} succeeded`, "#00FF88");
            }
          }, 800);
        }, offset);
      };
      attempt(1);
    };

    seq.forEach((id, i) => simulateNode(id, i * 750));
    setTimeout(() => push("simulation complete", "#00FF88"), seq.length * 750 + 1200);
  };


  useEffect(()=>{if(logRef.current)logRef.current.scrollTop=logRef.current.scrollHeight;},[log]);

  const handleSchedUpdate=async scheds=>{
    const nextNodes = nodes.map(n=>scheds[n.id]?{...n,config:{...n.config,cron:scheds[n.id].cron,enabled:scheds[n.id].enabled}}:n);
    setNodes(nextNodes);
    try {
      await saveFlow(nextNodes, edges);
      if (flowActive) {
        await setFlowActivation(true, nextNodes, { skipSave: true });
      }
    } catch (e) {
      pushLog(`save schedule: ${e.message}`, "#FF4444");
      throw e;
    }
  };

  const selNode=nodes.find(n=>n.id===sel);
  const _selConnId=selNode?.type==="connector"?selNode?.config?.connector_id:null;
  const _selAiProviderId=(selNode?.type==="ai"||selNode?.type==="content_bot")
    ? (selNode?.config?.provider_id || "ai_openai")
    : null;
  useEffect(()=>{
    if(!_selConnId||!auth?.token){setConnectorCreds([]);return;}
    apiFetch(`/credentials/${_selConnId}`,{},auth.token)
      .then(list=>setConnectorCreds((list||[]).filter(c=>c.name!=="server_config").map(c=>c.name)))
      .catch(()=>setConnectorCreds([]));
  },[_selConnId,auth?.token]);
  useEffect(()=>{
    if(!_selAiProviderId||!auth?.token){setAiProviderCreds([]);return;}
    apiFetch(`/credentials/${_selAiProviderId}`,{},auth.token)
      .then(list=>setAiProviderCreds((list||[]).map(c=>c.name)))
      .catch(()=>setAiProviderCreds([]));
  },[_selAiProviderId,auth?.token]);
  const activeTriggers=nodes.filter(n=>n.type==="trigger"&&n.config?.enabled!==false);
  const isolatedNodes = getIsolatedNodes();
  const nextRunLabel = nextRunAt
    ? new Date(nextRunAt).toLocaleString([], { month:"short", day:"2-digit", hour:"2-digit", minute:"2-digit" })
    : null;
  const TOOLBAR_GROUPS = [
    {
      id:"add",
      label:"Agregar",
      icon:<Plus size={15}/>,
      tone:"#FF7744",
      items:[
        {label:"Nodo manual", hint:"Dispara una prueba cuando lo necesites", icon:<Zap size={14}/>, onClick:()=>addNode("trigger","Manual")},
        {label:"Schedule", hint:"Ejecucion por calendario", icon:<Clock size={14}/>, onClick:()=>addNode("trigger","Schedule")},
        {label:"Webhook", hint:"Entrada desde otra app", icon:<Globe size={14}/>, onClick:()=>addNode("trigger","Webhook")},
        {divider:true},
        {label:"Conector...", hint:"Elige servicio y accion", icon:<Plug size={14}/>, color:"#00D4AA", onClick:()=>addNode("connector","Action")},
        {label:"If / Else", hint:"Rama true / false", icon:<GitBranch size={14}/>, color:"#FFB800", onClick:()=>addNode("condition","If / Else")},
        {label:"HTTP GET", hint:"Pide datos a una API", icon:<Globe size={14}/>, color:"#FF0099", onClick:()=>addNode("http","GET")},
        {label:"Debug / Print", hint:"Muestra el valor en el log", icon:<Terminal size={14}/>, color:"#00FFCC", onClick:()=>addNode("debug","Print")},
        {label:"Python Inline", hint:"Transforma datos con codigo", icon:<Terminal size={14}/>, color:"#00FF88", onClick:()=>addNode("code","Transform")},
      ],
    },
    {
      id:"file",
      label:"Archivo",
      icon:<FolderOpen size={15}/>,
      tone:"#7090FF",
      items:[
        {label:savingFlow ? "Guardando..." : "Guardar", hint:"Guarda el flujo actual", icon:savingFlow?<RefreshCw size={14} style={{animation:"spin 1s linear infinite"}}/>:<Save size={14}/>, disabled:savingFlow, onClick:()=>saveFlow().catch(e=>pushLog(`save: ${e.message}`, "#FF4444"))},
        {label:"Exportar", hint:"Descarga JSON del flujo", icon:<Download size={14}/>, onClick:exportFlow},
        {label:"Importar", hint:"Carga un flujo JSON", icon:<Upload size={14}/>, onClick:()=>importRef.current?.click()},
      ],
    },
    {
      id:"flow",
      label:"Flujo",
      icon:<Workflow size={15}/>,
      tone:"#FF7744",
      items:[
        {label:"Flujos", hint:"Abrir administrador", icon:<FolderOpen size={14}/>, onClick:()=>setShowFlowsMgr(true)},
        {label:"Versiones", hint:"Restaurar historial", icon:<History size={14}/>, onClick:loadVersions},
        {label:"IA Flow", hint:"Asistente para crear y probar flujos", icon:<Brain size={14}/>, color:"#9B4DFF", onClick:()=>setShowAiFlow(true)},
        {divider:true},
        {label:"Reiniciar lienzo", hint:"Vuelve al ejemplo base", icon:<RotateCcw size={14}/>, tone:"danger", color:"#FF5555", onClick:resetFlow},
      ],
    },
    {
      id:"automation",
      label:"Automatizar",
      icon:<Clock size={15}/>,
      tone:"#7090FF",
      items:[
        {label:"Programador", hint:"Configura horarios", icon:<Clock size={14}/>, onClick:()=>setShowSched(true)},
        {label:flowActive ? "Desactivar schedule" : "Activar schedule", hint:nextRunAt ? `Proxima: ${nextRunAt}` : "Usa los triggers activos", icon:activationBusy?<RefreshCw size={14} style={{animation:"spin 1s linear infinite"}}/>:<Activity size={14}/>, disabled:activationBusy, onClick:()=>setFlowActivation(!flowActive).catch(()=>{})},
      ],
    },
    {
      id:"settings",
      label:"Ajustes",
      icon:<Settings size={15}/>,
      tone:"#00D4AA",
      items:[
        {label:"Credenciales", hint:"APIs, bots y OAuth", icon:<Plug size={14}/>, color:"#00D4AA", onClick:()=>setShowCreds(true)},
        {label:"Cambiar password", hint:"Cuenta actual", icon:<Key size={14}/>, onClick:()=>setShowChangePw(true)},
        {label:"Usuarios", hint:"Gestionar cuentas", icon:<Users size={14}/>, onClick:()=>setShowAdminUsers(true)},
        {label:isLightTheme ? "Tema oscuro" : "Tema claro", hint:"Guardar apariencia", icon:isLightTheme?<Moon size={14}/>:<Sun size={14}/>, color:"#FFB800", onClick:onThemeToggle},
        {divider:true},
        {label:"Cerrar sesion", hint:auth.username, icon:<LogOut size={14}/>, tone:"danger", color:"#FF5555", onClick:onLogout},
      ],
    },
  ];

  return(
    <div className={`flowcraft-shell flowcraft-theme-${theme}`} style={{width:"100%",height:"100vh",background:"var(--fc-bg)",color:"var(--fc-text)",fontFamily:"'JetBrains Mono',monospace",display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .flowcraft-shell{
          --fc-bg:#080811;
          --fc-surface:#090916;
          --fc-surface-2:#0A0A18;
          --fc-panel:#090916;
          --fc-card:#0B0B1C;
          --fc-border:rgba(255,85,0,.12);
          --fc-border-soft:rgba(255,255,255,.07);
          --fc-text:#D8DCF8;
          --fc-muted:#7070A8;
          --fc-muted-soft:#3A3A70;
          --fc-soft:#383860;
          --fc-grid-dot:rgba(255,85,0,.055);
          --fc-grid-line:rgba(255,85,0,.07);
          --fc-canvas-base:#070711;
          --fc-shadow:rgba(0,0,0,.6);
          --fc-modal-backdrop:rgba(4,4,14,.9);
          --fc-modal-bg:#09091A;
          --fc-modal-border:rgba(0,212,170,.15);
          --fc-modal-shadow:0 0 80px rgba(0,212,170,.07);
          --fc-control-bg:rgba(255,255,255,.03);
          --fc-control-border:rgba(255,255,255,.07);
          --fc-input-bg:#07071B;
          --fc-input-border:rgba(255,255,255,.07);
          --fc-input-text:#A0A8D8;
          --fc-code-bg:rgba(0,0,0,.22);
          --fc-node-bg:#0D0D1F;
          --fc-node-border:rgba(255,255,255,.06);
          --fc-node-text:#CDD0F0;
          --fc-handle-bg:#0D0D1F;
          --fc-log-bg:rgba(7,7,17,.95);
        }
        .flowcraft-theme-dark{}
        .flowcraft-theme-light{
          --fc-bg:#F5F7FB;
          --fc-surface:#FFFFFF;
          --fc-surface-2:#FFF8F3;
          --fc-panel:#FFFFFF;
          --fc-card:#FFFFFF;
          --fc-border:rgba(220,92,24,.22);
          --fc-border-soft:rgba(38,52,84,.13);
          --fc-text:#182238;
          --fc-muted:#53617E;
          --fc-muted-soft:#687590;
          --fc-soft:#DCE3F0;
          --fc-grid-dot:rgba(219,99,33,.13);
          --fc-grid-line:rgba(72,92,140,.11);
          --fc-canvas-base:#F7F9FE;
          --fc-shadow:rgba(39,54,83,.18);
          --fc-modal-backdrop:rgba(245,247,251,.72);
          --fc-modal-bg:#FFFFFF;
          --fc-modal-border:rgba(38,52,84,.13);
          --fc-modal-shadow:0 24px 80px rgba(39,54,83,.18);
          --fc-control-bg:rgba(255,255,255,.78);
          --fc-control-border:rgba(38,52,84,.12);
          --fc-input-bg:#FFFFFF;
          --fc-input-border:rgba(38,52,84,.14);
          --fc-input-text:#25314A;
          --fc-code-bg:rgba(244,247,252,.88);
          --fc-node-bg:#FFFFFF;
          --fc-node-border:rgba(38,52,84,.16);
          --fc-node-text:#202A44;
          --fc-handle-bg:#FFFFFF;
          --fc-log-bg:rgba(255,255,255,.94);
        }
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-track{background:var(--fc-canvas-base)}::-webkit-scrollbar-thumb{background:#FF5500;border-radius:8px}
        .nd{cursor:grab;transition:filter .18s}.nd:active{cursor:grabbing}
        .nd.sel{filter:drop-shadow(0 0 14px rgba(255,85,0,.55))}
        .nd.run{filter:drop-shadow(0 0 18px rgba(255,180,0,.75))}
        .nd.done{filter:drop-shadow(0 0 10px rgba(0,255,136,.35))}
        .nd.fail{filter:drop-shadow(0 0 16px rgba(255,50,50,.7))}
        .nd.retry{filter:drop-shadow(0 0 16px rgba(255,184,0,.6))}
        .hnd{cursor:crosshair;transition:r .13s}.hnd:hover{r:8!important}
        .connection-hit-zone{cursor:crosshair;pointer-events:all}
        .si{cursor:pointer;padding:9px 11px;border-radius:7px;border:1px solid rgba(255,255,255,.06);background:rgba(255,255,255,.025);transition:all .14s;margin-bottom:5px;display:flex;align-items:center;gap:9px;color:#7070A8;min-height:36px}
        .si:hover{background:rgba(255,85,0,.1);border-color:rgba(255,85,0,.25);color:#FF7744}
        .si.conn{color:#606098}.si.conn:hover{background:rgba(0,212,170,.1);border-color:rgba(0,212,170,.25);color:#00D4AA}
        .tb{padding:8px 12px;border-radius:7px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.035);color:#8383BC;font-size:12px;cursor:pointer;transition:all .14s;font-family:inherit;display:flex;align-items:center;gap:7px;min-height:36px}
        .tb:hover{background:rgba(255,85,0,.12);border-color:rgba(255,85,0,.3);color:#FF7744}
        .menu-btn.open{box-shadow:0 0 0 1px rgba(255,255,255,.025),0 8px 24px rgba(0,0,0,.28)}
        .action-menu-wrap{position:relative;display:flex}
        .action-menu{position:absolute;top:calc(100% + 8px);left:0;min-width:244px;padding:8px;background:#0B0B1C;border:1px solid rgba(255,255,255,.08);border-radius:10px;box-shadow:0 18px 60px rgba(0,0,0,.6);z-index:1200;display:flex;flex-direction:column;gap:3px}
        .action-menu-item{width:100%;border:1px solid transparent;background:transparent;border-radius:8px;padding:9px 10px;display:flex;align-items:center;gap:10px;text-align:left;cursor:pointer;font-family:inherit;color:#A8ADD8;transition:all .12s}
        .action-menu-item:hover{background:rgba(255,85,0,.1);border-color:rgba(255,85,0,.2);color:#F4D0BC}
        .action-menu-item:disabled{opacity:.45;cursor:not-allowed}
        .action-menu-item.danger:hover{background:rgba(255,68,68,.1);border-color:rgba(255,68,68,.22);color:#FF8080}
        .action-menu-icon{width:18px;display:flex;justify-content:center;flex-shrink:0}
        .action-menu-copy{display:flex;flex-direction:column;gap:2px;min-width:0}
        .action-menu-label{font-size:12px;line-height:1.2}
        .action-menu-hint{font-size:9px;color:#4A4A78;line-height:1.25}
        .action-menu-divider{height:1px;background:rgba(255,255,255,.06);margin:5px 4px}
        .account-menu-wrap{position:relative;display:flex}
        .account-menu-btn{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,.075);background:rgba(255,255,255,.03);color:#8D8DCA;font-size:12px;cursor:pointer;font-family:inherit;min-height:38px}
        .account-menu-btn:hover,.account-menu-btn.open{background:rgba(112,144,255,.08);border-color:rgba(112,144,255,.25);color:#B8C4FF}
        .account-menu{position:absolute;top:calc(100% + 8px);right:0;width:220px;padding:8px;background:#0B0B1C;border:1px solid rgba(255,255,255,.08);border-radius:10px;box-shadow:0 18px 60px rgba(0,0,0,.6);z-index:1300;display:flex;flex-direction:column;gap:3px}
        .account-menu-item{width:100%;border:1px solid transparent;background:transparent;border-radius:8px;padding:10px;display:flex;align-items:center;gap:10px;text-align:left;cursor:pointer;font-family:inherit;color:#A8ADD8;transition:all .12s;font-size:12px}
        .account-menu-item:hover{background:rgba(112,144,255,.1);border-color:rgba(112,144,255,.22);color:#E0E6FF}
        .account-menu-item.danger:hover{background:rgba(255,68,68,.1);border-color:rgba(255,68,68,.22);color:#FF8080}
        .flowcraft-canvas-bg{background:
          radial-gradient(circle at 28% 18%, rgba(255,85,0,.14), transparent 28%),
          radial-gradient(circle at 70% 64%, rgba(112,144,255,.10), transparent 32%),
          linear-gradient(rgba(255,85,0,.07) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,85,0,.055) 1px, transparent 1px),
          var(--fc-canvas-base);
          background-size:100% 100%,100% 100%,48px 48px,48px 48px,100% 100%;
        }
        .flowcraft-theme-light .flowcraft-canvas-bg{background:
          radial-gradient(circle at 26% 18%, rgba(255,117,42,.22), transparent 30%),
          radial-gradient(circle at 74% 62%, rgba(80,120,210,.15), transparent 34%),
          linear-gradient(var(--fc-grid-line) 1px, transparent 1px),
          linear-gradient(90deg, var(--fc-grid-dot) 1px, transparent 1px),
          var(--fc-canvas-base);
          background-size:100% 100%,100% 100%,48px 48px,48px 48px,100% 100%;
        }
        .flowcraft-theme-light .tb{background:rgba(255,255,255,.86)!important;border-color:rgba(38,52,84,.12)!important;color:#42506D!important;box-shadow:0 4px 18px rgba(39,54,83,.07)}
        .flowcraft-theme-light .tb:hover{background:rgba(255,236,222,.96)!important;border-color:rgba(255,85,0,.25)!important;color:#C7470A!important}
        .flowcraft-theme-light .si{background:rgba(255,255,255,.74)!important;border-color:rgba(38,52,84,.10)!important;color:#485675!important}
        .flowcraft-theme-light .si:hover{background:rgba(255,239,228,.9)!important;border-color:rgba(255,85,0,.25)!important;color:#C7470A!important}
        .flowcraft-theme-light .action-menu,
        .flowcraft-theme-light .account-menu{background:#FFFFFF!important;border-color:rgba(38,52,84,.12)!important;box-shadow:0 18px 50px rgba(39,54,83,.16)!important}
        .flowcraft-theme-light .action-menu-item,
        .flowcraft-theme-light .account-menu-item{color:#30405E!important}
        .flowcraft-theme-light .action-menu-item:hover,
        .flowcraft-theme-light .account-menu-item:hover{background:rgba(255,85,0,.09)!important;border-color:rgba(255,85,0,.18)!important;color:#B8420A!important}
        .flowcraft-theme-light .action-menu-hint{color:#6C7891!important}
        .flowcraft-theme-light .action-menu-divider{background:rgba(38,52,84,.10)!important}
        .flowcraft-theme-light .account-menu-btn{background:rgba(255,255,255,.92)!important;border-color:rgba(38,52,84,.13)!important;color:#33415E!important}
        .flowcraft-theme-light .cfg-in{background:#FFFFFF!important;border-color:rgba(38,52,84,.14)!important;color:#25314A!important}
        .flowcraft-theme-light .run-btn{background:rgba(255,85,0,.14)!important;color:#CC4200!important}
        .flowcraft-theme-light .credentials-modal-backdrop{background:var(--fc-modal-backdrop)!important}
        .flowcraft-theme-light .credentials-modal-card{background:var(--fc-modal-bg)!important;border-color:var(--fc-modal-border)!important;box-shadow:var(--fc-modal-shadow)!important}
        .flowcraft-theme-light .credentials-modal-card input,
        .flowcraft-theme-light .credentials-modal-card textarea,
        .flowcraft-theme-light .credentials-modal-card select{background:var(--fc-input-bg)!important;border-color:var(--fc-input-border)!important;color:var(--fc-input-text)!important}
        .flowcraft-theme-light .credentials-modal-card details{background:#FFFFFF!important}
        .flowcraft-theme-light .credentials-modal-card code{color:#33415E!important}
        .flowcraft-theme-light .credentials-panel-list{background:#FBFCFF!important}
        .flowcraft-theme-light .flows-modal-backdrop{background:var(--fc-modal-backdrop)!important}
        .flowcraft-theme-light .flows-modal-card{background:var(--fc-modal-bg)!important;border-color:rgba(255,85,0,.16)!important;box-shadow:var(--fc-modal-shadow)!important}
        .flowcraft-theme-light .flows-modal-search{background:var(--fc-input-bg)!important;border-color:var(--fc-input-border)!important;color:var(--fc-input-text)!important}
        .flowcraft-theme-light .flow-list-row{background:#FFFFFF!important;border-color:rgba(38,52,84,.12)!important;box-shadow:0 8px 22px rgba(39,54,83,.06)}
        .flowcraft-theme-light .zoom-control-btn{background:#FFFFFF!important;border-color:rgba(255,85,0,.22)!important;box-shadow:0 8px 22px rgba(39,54,83,.12)!important}
        .flowcraft-theme-light .execution-log-panel{background:var(--fc-log-bg)!important;border-color:rgba(255,85,0,.16)!important;box-shadow:0 -10px 28px rgba(39,54,83,.08)!important}
        .flowcraft-theme-light .nd{filter:drop-shadow(0 10px 18px rgba(39,54,83,.12))}
        .flowcraft-theme-light .nd.sel{filter:drop-shadow(0 0 14px rgba(255,85,0,.30)) drop-shadow(0 12px 24px rgba(39,54,83,.12))}
        .creds-btn{background:rgba(0,212,170,.08);border-color:rgba(0,212,170,.25);color:#00A88A}
        .creds-btn:hover{background:rgba(0,212,170,.18);color:#00D4AA}
        .sched-btn{background:rgba(112,144,255,.08);border-color:rgba(112,144,255,.25);color:#7090D8}
        .sched-btn:hover{background:rgba(112,144,255,.18);color:#A0B8FF}
        .run-btn{background:rgba(255,85,0,.2);border:1px solid rgba(255,85,0,.45);color:#FF6622;padding:9px 18px;border-radius:8px;font-size:13px;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:7px;transition:all .14s;min-height:38px}
        .run-btn:hover{background:rgba(255,85,0,.3)}
        .cfg-in{width:100%;background:#0B0B1B;border:1px solid rgba(255,255,255,.08);border-radius:7px;padding:8px 10px;font-size:12px;outline:none;font-family:inherit;transition:border-color .15s;color:#A2A6D8;min-height:36px}
        .cfg-in:focus{border-color:rgba(255,85,0,.35)}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes flow{to{stroke-dashoffset:-18}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes fin{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
        @keyframes errPulse{0%,100%{opacity:1}50%{opacity:.55}}
        .ll{animation:fin .2s ease}
      `}</style>

      {/* TOOLBAR */}
      <div style={{height:58,background:"var(--fc-surface-2)",borderBottom:"1px solid var(--fc-border)",display:"flex",alignItems:"center",padding:"0 16px",gap:9,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginRight:10}}>
          <div style={{width:34,height:34,background:"linear-gradient(135deg,#FF5500,#CC2200)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 0 14px rgba(255,85,0,.45)"}}><Workflow size={17} color="#fff"/></div>
          <span style={{color:"#FF5500",fontWeight:700,fontSize:15,letterSpacing:".06em"}}>FLOWCRAFT</span>
          <span style={{color:"var(--fc-soft)",fontSize:10}}>/</span>
          {editingName ? (
            <input
              autoFocus
              value={flowName}
              onChange={e => setFlowName(e.target.value)}
              onBlur={() => setEditingName(false)}
              onKeyDown={e => { if(e.key==="Enter"||e.key==="Escape") setEditingName(false); }}
              style={{background:"#0A0A1C",border:"1px solid rgba(255,85,0,.35)",borderRadius:6,padding:"6px 9px",color:"#F0C090",fontSize:12,fontFamily:"inherit",outline:"none",minWidth:120,maxWidth:220}}/>
          ) : (
            <span
              title="Click or double click to rename"
              onClick={() => setEditingName(true)}
              onDoubleClick={() => setEditingName(true)}
              style={{color:"var(--fc-muted)",fontSize:12,cursor:"text",padding:"4px 7px",borderRadius:6,border:"1px solid transparent",transition:"all .12s"}}
              onMouseOver={e=>{e.currentTarget.style.borderColor="rgba(255,85,0,.2)";e.currentTarget.style.color="#8080B8";}}
              onMouseOut={e=>{e.currentTarget.style.borderColor="transparent";e.currentTarget.style.color="#6A6AA0";}}>
              {flowName || "Untitled"}
            </span>
          )}
        </div>
        <div style={{width:1,height:28,background:"var(--fc-soft)",margin:"0 4px"}}/>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {TOOLBAR_GROUPS.map(group=>(
            <ActionMenu
              key={group.id}
              menuId={group.id}
              label={group.label}
              icon={group.icon}
              tone={group.tone}
              items={group.items}
              openMenu={openMenu}
              setOpenMenu={setOpenMenu}
            />
          ))}
        </div>
        <input ref={importRef} type="file" accept="application/json,.json" onChange={importFlowFile} style={{display:"none"}}/>
        <div style={{flex:1}}/>
        <div style={{display:"flex",alignItems:"center",gap:5,marginRight:8}}>
          {flowActive&&(
            <div title={nextRunAt?`Next run: ${nextRunAt}`:"Schedule active"} style={{background:"rgba(0,212,170,.07)",border:"1px solid rgba(0,212,170,.22)",borderRadius:4,padding:"2px 7px",fontSize:9,color:"#00D4AA",display:"flex",alignItems:"center",gap:4}}>
              <Clock size={8}/> {nextRunLabel ? `next ${nextRunLabel}` : "active"}
            </div>
          )}
          {activeTriggers.map(n=>(
            <div key={n.id} title={n.config?.cron} style={{background:"rgba(255,85,0,.07)",border:"1px solid rgba(255,85,0,.18)",borderRadius:4,padding:"2px 7px",fontSize:9,color:"#FF7744",display:"flex",alignItems:"center",gap:4}}>
              <Activity size={8}/> {cronToHuman(n.config?.cron)||n.config?.cron||"manual"}
            </div>
          ))}
          {isolatedNodes.length>0&&(
            <div className="run-warning-badge" title="Hay nodos sin conectar" style={{background:"rgba(255,184,0,.10)",border:"1px solid rgba(255,184,0,.26)",borderRadius:4,padding:"2px 7px",fontSize:9,color:"#FFB800",display:"flex",alignItems:"center",gap:4}}>
              <AlertTriangle size={8}/> {isolatedNodes.length} aislado{isolatedNodes.length>1?"s":""}
            </div>
          )}
          {failed.size>0&&(
            <div style={{background:"rgba(255,50,50,.1)",border:"1px solid rgba(255,50,50,.25)",borderRadius:4,padding:"2px 7px",fontSize:9,color:"#FF5555",display:"flex",alignItems:"center",gap:4,animation:"errPulse 1.5s ease-in-out infinite"}}>
              <AlertTriangle size={8}/> {failed.size} failed
            </div>
          )}
        </div>
        <span style={{color:"#2D2D58",fontSize:10}}>{nodes.length}n · {edges.length}e · {Number.isFinite(zoom) ? Math.round(zoom*100) : 100}%</span>
        <button className="run-btn" disabled={isDispatching}
          onClick={()=>{setOpenMenu(null);runFlow();}}
          style={isDispatching?{opacity:.55,cursor:"not-allowed",pointerEvents:"none"}:{}}>
          {isolatedNodes.length>0&&!isDispatching&&<span className="run-warning-badge" style={{display:"flex",alignItems:"center",color:"#FFB800"}}><AlertTriangle size={12}/></span>}
          {isDispatching
            ? <><span style={{display:"inline-block",animation:"pulse .75s ease-in-out infinite",marginRight:4}}>⬤</span> Ejecutando...</>
            : <><Play size={13}/> Ejecutar</>}
        </button>
        <div style={{width:1,height:20,background:"var(--fc-soft)",margin:"0 3px"}}/>
        <UserAccountMenu
          username={auth.username}
          open={userMenuOpen}
          setUserMenuOpen={setUserMenuOpen}
          onChangePassword={()=>setShowChangePw(true)}
          onLogout={onLogout}
        />
      </div>

      <div style={{flex:1,display:"flex",overflow:"hidden"}}>

        {/* SIDEBAR */}
        {(()=>{
          const toggleSection=key=>setOpenSections(p=>{const s=new Set(p);s.has(key)?s.delete(key):s.add(key);return s;});
          const SectionBtn=({skey,color,label,icon})=>{
            const open=openSections.has(skey);
            return(
              <button onClick={()=>toggleSection(skey)} style={{width:"100%",display:"flex",alignItems:"center",gap:9,
                background:open?`${color}12`:"transparent",border:`1px solid ${open?color+"30":"transparent"}`,
                borderRadius:8,padding:"10px 11px",cursor:"pointer",fontFamily:"inherit",marginBottom:open?4:2,transition:"all .15s",minHeight:40}}>
                {icon&&<span style={{color,display:"flex",opacity:.85}}>{icon}</span>}
                <span style={{color:open?color:"#7070A0",fontSize:12,fontWeight:600,flex:1,textAlign:"left",letterSpacing:".02em"}}>{label}</span>
                <span style={{color:open?color+"90":"#2A2A4A",display:"flex"}}>{open?<ChevronDown size={12}/>:<ChevronRight size={12}/>}</span>
              </button>
            );
          };
          return(
            <div style={{width:260,background:"var(--fc-panel)",borderRight:"1px solid var(--fc-border)",padding:"14px 10px",overflowY:"auto",flexShrink:0}}>
              <div style={{color:"var(--fc-muted-soft)",fontSize:10,letterSpacing:".2em",marginBottom:10,paddingLeft:4,fontWeight:700}}>NODOS</div>
              {Object.entries(NODE_TYPES).filter(([t])=>t!=="connector").map(([type,def])=>{
                const open=openSections.has(type);
                return(
                  <div key={type} style={{marginBottom:1}}>
                    <SectionBtn skey={type} color={def.color} label={def.label} icon={NODE_ICON(type)}/>
                    {open&&(
                      <div style={{marginLeft:6,marginBottom:4}}>
                        {def.subtypes.map(sub=>(
                          <div key={sub} className="si" onClick={()=>addNode(type,sub)}
                            style={{fontSize:12}}>
                            <span style={{fontSize:12}}>{sub}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div style={{height:1,background:"rgba(255,255,255,.04)",margin:"14px 4px 12px"}}/>
              <div style={{color:"var(--fc-muted-soft)",fontSize:10,letterSpacing:".2em",marginBottom:10,paddingLeft:4,fontWeight:700}}>CONECTORES</div>
              {Object.entries(CONNECTOR_CATS).map(([cat,catDef])=>{
                const catConns=Object.entries(CONNECTORS).filter(([,c])=>c.cat===cat);
                if(!catConns.length)return null;
                const catKey=`conn_${cat}`;
                const open=openSections.has(catKey);
                return(
                  <div key={cat} style={{marginBottom:1}}>
                    <SectionBtn skey={catKey} color={catDef.color} label={catDef.label}/>
                    {open&&(
                      <div style={{marginLeft:6,marginBottom:4}}>
                        {catConns.map(([cid,def])=>{
                          const hasCred = credentialTargetHasCred(credentialStatus, cid);
                          const st = credentialStatusStyle(cid, hasCred);
                          return (
                            <div key={cid} className="si conn" onClick={()=>addConnectorNode(cid)}
                              style={{fontSize:12}}>
                              <span style={{color:def.color,display:"flex",flexShrink:0}}>{def.icon}</span>
                              <span style={{fontSize:12,flex:1,minWidth:0}}>{def.name}</span>
                              <span style={{fontSize:7,padding:"2px 5px",borderRadius:999,background:st.background,border:`1px solid ${st.border}`,color:st.color,whiteSpace:"nowrap"}}>
                                {credentialStatusLabel(cid, hasCred)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* CANVAS */}
        <div className="flowcraft-canvas-bg" style={{flex:1,position:"relative",overflow:"hidden"}}>
          <svg ref={svgRef} width="100%" height="100%"
            style={{display:"block",cursor:panning?"grabbing":"default"}}
            onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={onUp} onMouseDown={onCanvasMD}>
            <defs>
              <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse" x={pan.x%26} y={pan.y%26}>
                <circle cx="13" cy="13" r=".7" fill="rgba(255,255,255,.055)"/>
              </pattern>
              <marker id="arr"      markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto"><polygon points="0 0,7 2.5,0 5" fill="#FF5500" opacity=".65"/></marker>
              <marker id="arr-done" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto"><polygon points="0 0,7 2.5,0 5" fill="#00FF88" opacity=".8"/></marker>
              <marker id="arr-run"  markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto"><polygon points="0 0,7 2.5,0 5" fill="#FFB800" opacity=".9"/></marker>
              <marker id="arr-fail" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto"><polygon points="0 0,7 2.5,0 5" fill="#FF4444" opacity=".9"/></marker>
            </defs>
            <rect data-bg="1" width="100%" height="100%" fill="url(#dots)"/>
            <g transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}>

              {/* Edges */}
              {edges.map(e=>{
                const sn=nodes.find(n=>n.id===e.src),tn=nodes.find(n=>n.id===e.tgt);
                if(!sn||!tn)return null;
                const def=NODE_TYPES[sn.type]||NODE_TYPES.connector;
                const sp=getHandlePos(sn,e.sh,true),tp=getHandlePos(tn,e.th,false);
                const path=bezier(sp.x,sp.y,tp.x,tp.y);
                const isDone=done.has(e.src)&&done.has(e.tgt);
                const isRun=running.has(e.src)||retrying.has(e.src);
                const isFail=failed.has(e.src);
                const isHover=hoverEdgeId===e.id;
                const ec=isFail?"#FF4444":isDone?"#00FF88":isRun?"#FFB800":"#FF5500";
                return(<g key={e.id} onMouseEnter={()=>setHoverEdgeId(e.id)} onMouseLeave={()=>setHoverEdgeId(null)}>
                  <path className="connection-hit-zone" d={path} fill="none" stroke="transparent" strokeWidth={18}/>
                  <path d={path} fill="none" stroke={ec} strokeWidth={isHover?8:5} opacity={isHover?.12:.06}/>
                  <path d={path} fill="none" stroke={ec} strokeWidth={isHover?2.5:1.5} opacity={isHover?.95:(isDone?.85:isRun||isFail?.9:.3)}
                    strokeDasharray={(isRun||isFail)?"7 4":"none"} style={(isRun||isFail)?{animation:"flow .9s linear infinite"}:{}}
                    markerEnd={isFail?"url(#arr-fail)":isDone?"url(#arr-done)":isRun?"url(#arr-run)":"url(#arr)"}/>
                </g>);
              })}

              {/* Active connection line */}
              {connect&&<path d={bezier(connect.x,connect.y,mouse.x,mouse.y)} fill="none" stroke="#00D4AA" strokeWidth={1.5} strokeDasharray="6 4" opacity={.7}/>}

              {/* Nodes */}
              {nodes.map(node=>{
                const isConn=node.type==="connector";
                const connDef=isConn?CONNECTORS[node.config?.connector_id]:null;
                const def=NODE_TYPES[node.type]||NODE_TYPES.connector;
                const nodeColor=isConn?(connDef?.color||"#00D4AA"):def.color;
                const h=getNodeH(node.type);
                const isRun=running.has(node.id);
                const isDone=done.has(node.id);
                const isFail=failed.has(node.id);
                const isRetry=retrying.has(node.id);
                const isSel=sel===node.id;
                const errMsg=errors[node.id];
                const retryCfg=node.config?.retry||{attempts:1,delay:0};

                let cls="nd";
                if(isSel)  cls+=" sel";
                if(isRun)  cls+=" run";
                if(isDone) cls+=" done";
                if(isFail) cls+=" fail";
                if(isRetry)cls+=" retry";

                return(<g key={node.id} className={cls} onMouseDown={e=>onNodeMD(e,node)}>
                  {isSel &&<rect x={node.x-3} y={node.y-3} width={NODE_W+6} height={h+6} rx={11} fill="none" stroke="rgba(255,85,0,.45)" strokeWidth={1.5} strokeDasharray="4 3"/>}
                  {isRun &&<rect x={node.x-4} y={node.y-4} width={NODE_W+8} height={h+8} rx={12} fill="none" stroke="#FFB800" strokeWidth={1.5} opacity={.65} style={{animation:"pulse .75s ease-in-out infinite"}}/>}
                  {isFail&&<rect x={node.x-4} y={node.y-4} width={NODE_W+8} height={h+8} rx={12} fill="none" stroke="#FF4444" strokeWidth={2} opacity={.8} style={{animation:"errPulse 1s ease-in-out infinite"}}/>}
                  {isRetry&&<rect x={node.x-4} y={node.y-4} width={NODE_W+8} height={h+8} rx={12} fill="none" stroke="#FFB800" strokeWidth={1.5} opacity={.7} strokeDasharray="6 3"/>}
                  {isDone&&<rect x={node.x-2} y={node.y-2} width={NODE_W+4} height={h+4} rx={10} fill="none" stroke="rgba(0,255,136,.35)" strokeWidth={1}/>}

                  {/* Body */}
                  <rect x={node.x} y={node.y} width={NODE_W} height={h} rx={10} fill="var(--fc-node-bg)"
                    stroke={isFail?"rgba(255,68,68,.3)":isDone?"rgba(0,255,136,.2)":isSel?"rgba(255,85,0,.45)":"var(--fc-node-border)"} strokeWidth={1}/>
                  <rect x={node.x} y={node.y} width={NODE_W} height={34} rx={10} fill={`${nodeColor}12`}/>
                  <rect x={node.x} y={node.y+26} width={NODE_W} height={8} fill={`${nodeColor}12`}/>
                  <rect x={node.x} y={node.y+6} width={3} height={h-12} rx={1.5} fill={isFail?"#FF4444":isDone?"#00FF88":nodeColor} opacity={.62}/>

                  {/* Icon */}
                  <foreignObject x={node.x+9} y={node.y+10} width={16} height={16}>
                    <div style={{color:isFail?"#FF4444":nodeColor,display:"flex",alignItems:"center",justifyContent:"center",width:16,height:16}}>
                      {NODE_ICON(node.type, node.config)}
                    </div>
                  </foreignObject>

                  {/* Type label */}
                  <text x={node.x+34} y={node.y+22} fontSize={9} fill={isFail?"#FF4444":nodeColor} style={{fontFamily:"JetBrains Mono",letterSpacing:".08em"}}>
                    {isConn&&connDef ? connDef.name.toUpperCase() : def.label.toUpperCase()}
                  </text>

                  {/* Subtype / action */}
                  <text x={node.x+16} y={node.y+58} fontSize={13} fill={isFail?"#FF8080":"var(--fc-node-text)"} style={{fontFamily:"Plus Jakarta Sans",fontWeight:600}}>
                    {isConn&&node.config?.action_id ? node.config.action_id : node.subtype}
                  </text>

                  {/* Cron badge on triggers */}
                  {node.type==="trigger"&&node.config?.cron&&(
                    <text x={node.x+16} y={node.y+74} fontSize={9} fill="rgba(112,144,255,.62)" style={{fontFamily:"JetBrains Mono"}}>{node.config.cron}</text>
                  )}

                  {/* Retry badge */}
                  {isConn&&retryCfg.attempts>1&&(
                    <g>
                      <rect x={node.x+NODE_W-46} y={node.y+h-20} width={38} height={13} rx={3} fill="rgba(255,184,0,.1)" stroke="rgba(255,184,0,.2)" strokeWidth={.7}/>
                      <text x={node.x+NODE_W-27} y={node.y+h-10} fontSize={7.5} fill="rgba(255,184,0,.7)" textAnchor="middle" style={{fontFamily:"JetBrains Mono"}}>retry×{retryCfg.attempts}</text>
                    </g>
                  )}

                  {/* Error tooltip */}
                  {(isFail||isRetry)&&errMsg&&(
                    <g>
                      <rect x={node.x} y={node.y-32} width={NODE_W} height={26} rx={5} fill="#1A0808" stroke="rgba(255,68,68,.4)" strokeWidth={1}/>
                      <text x={node.x+8} y={node.y-16} fontSize={8.5} fill="#FF8080" style={{fontFamily:"JetBrains Mono"}}>
                        {errMsg.length>36?errMsg.slice(0,36)+"…":errMsg}
                      </text>
                      {isRetry&&(
                        <text x={node.x+8} y={node.y-6} fontSize={7.5} fill="#FFB800" style={{fontFamily:"JetBrains Mono"}}>Retrying...</text>
                      )}
                    </g>
                  )}

                  {/* Status badge */}
                  {isDone&&<g><circle cx={node.x+NODE_W-14} cy={node.y+15} r={7} fill="rgba(0,255,136,.13)" stroke="#00FF88" strokeWidth={1}/><foreignObject x={node.x+NODE_W-20} y={node.y+9} width={12} height={12}><div style={{color:"#00FF88",display:"flex",alignItems:"center",justifyContent:"center"}}><CheckCircle size={11}/></div></foreignObject></g>}
                  {isRun &&<g style={{animation:"pulse .75s ease-in-out infinite"}}><circle cx={node.x+NODE_W-14} cy={node.y+15} r={7} fill="rgba(255,184,0,.13)" stroke="#FFB800" strokeWidth={1}/><circle cx={node.x+NODE_W-14} cy={node.y+15} r={2.5} fill="#FFB800"/></g>}
                  {isFail&&<g><circle cx={node.x+NODE_W-14} cy={node.y+15} r={7} fill="rgba(255,68,68,.13)" stroke="#FF4444" strokeWidth={1}/><foreignObject x={node.x+NODE_W-20} y={node.y+9} width={12} height={12}><div style={{color:"#FF4444",display:"flex",alignItems:"center",justifyContent:"center"}}><AlertTriangle size={11}/></div></foreignObject></g>}
                  {isRetry&&<g style={{animation:"spin 1s linear infinite"}}><circle cx={node.x+NODE_W-14} cy={node.y+15} r={7} fill="rgba(255,184,0,.13)" stroke="#FFB800" strokeWidth={1}/><foreignObject x={node.x+NODE_W-20} y={node.y+9} width={12} height={12}><div style={{color:"#FFB800",display:"flex",alignItems:"center",justifyContent:"center"}}><RotateCw size={11}/></div></foreignObject></g>}

                  {/* Manual retry button — appears on bottom of failed nodes */}
                  {isFail&&!isRetry&&(
                    <g onClick={e=>{e.stopPropagation();manualRetry(node.id);}} style={{cursor:"pointer"}}>
                      <rect x={node.x+NODE_W/2-28} y={node.y+h+4} width={56} height={17} rx={4}
                        fill="rgba(255,184,0,.15)" stroke="rgba(255,184,0,.4)" strokeWidth={1}/>
                      <foreignObject x={node.x+NODE_W/2-26} y={node.y+h+5} width={52} height={15}>
                        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:3,color:"#FFB800",fontSize:9,fontFamily:"JetBrains Mono,monospace",height:15}}>
                          <X size={9}/> Dismiss
                        </div>
                      </foreignObject>
                    </g>
                  )}

                  {/* Handles */}
                  {def.inputs.map((hnd,i)=>{const cnt=def.inputs.length,hy=node.y+h/2+(i-(cnt-1)/2)*24;return(<g key={`i${hnd}`} onMouseDown={e=>onHandle(e,node.id,hnd,false)} onMouseUp={e=>connect&&onHandle(e,node.id,hnd,false)} onClick={e=>e.stopPropagation()}><circle className="connection-hit-zone" cx={node.x} cy={hy} r={12} fill="transparent" stroke="transparent"/><circle className="hnd" cx={node.x} cy={hy} r={6} fill="var(--fc-handle-bg)" stroke={nodeColor} strokeWidth={1.7} opacity={.85}/>{cnt>1&&<text x={node.x+10} y={hy+4} fontSize={8} fill={nodeColor} opacity={.58}>{hnd}</text>}</g>);})}
                  {def.outputs.map((hnd,i)=>{const cnt=def.outputs.length,hy=node.y+h/2+(i-(cnt-1)/2)*24;return(<g key={`o${hnd}`} onMouseDown={e=>onHandle(e,node.id,hnd,true)} onMouseUp={e=>connect&&onHandle(e,node.id,hnd,true)} onClick={e=>e.stopPropagation()}><circle className="connection-hit-zone" cx={node.x+NODE_W} cy={hy} r={12} fill="transparent" stroke="transparent"/><circle className="hnd" cx={node.x+NODE_W} cy={hy} r={6} fill={nodeColor} stroke={nodeColor} strokeWidth={1.7} opacity={.82}/>{cnt>1&&<text x={node.x+NODE_W-10} y={hy+4} fontSize={8} fill={nodeColor} opacity={.58} textAnchor="end">{hnd}</text>}</g>);})}
                </g>);
              })}
            </g>
          </svg>

          {/* Zoom controls */}
          <div style={{position:"absolute",bottom:88,right:16,display:"flex",flexDirection:"column",gap:3}}>
            {[
              [<Plus size={12}/>,  ()=>setZoom(z=>Math.min(z*1.15,3)),    "Zoom in"],
              [<Minus size={12}/>, ()=>setZoom(z=>Math.max(z*.85,.2)),     "Zoom out"],
              [<LayoutGrid size={11}/>, fitToScreen, "Centrar vista"],
            ].map(([ic,fn,title],i)=>(
              <button key={i} title={title} className="zoom-control-btn" onClick={fn}
                style={{width:30,height:30,borderRadius:5,border:"1px solid rgba(255,85,0,.2)",background:"var(--fc-node-bg)",color:"#FF5500",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>{ic}</button>
            ))}
          </div>

          {/* Minimap */}
          {validCanvasNodes(nodes).length > 1 && (()=>{
            const miniNodes = validCanvasNodes(nodes);
            const MM_W=148, MM_H=94;
            const xs=miniNodes.map(n=>n.x), ys=miniNodes.map(n=>n.y);
            const minX=Math.min(...xs), maxX=Math.max(...miniNodes.map(n=>n.x+NODE_W));
            const minY=Math.min(...ys), maxY=Math.max(...miniNodes.map(n=>n.y+80));
            const fw=maxX-minX||1, fh=maxY-minY||1;
            const sc=Math.min((MM_W-12)/fw,(MM_H-12)/fh);
            const ox=(MM_W-fw*sc)/2, oy=(MM_H-fh*sc)/2;
            return(
              <div style={{position:"absolute",bottom:log.length?98:42,right:56,width:MM_W,height:MM_H,
                background:"var(--fc-surface-2)",border:"1px solid rgba(255,85,0,.13)",
                borderRadius:8,overflow:"hidden",opacity:.88,pointerEvents:"none"}}>
                <svg width={MM_W} height={MM_H} style={{display:"block"}}>
                  {edges.map(e=>{
                    const sn=miniNodes.find(n=>n.id===e.src),tn=miniNodes.find(n=>n.id===e.tgt);
                    if(!sn||!tn)return null;
                    return<line key={e.id}
                      x1={ox+(sn.x+NODE_W/2-minX)*sc} y1={oy+(sn.y+40-minY)*sc}
                      x2={ox+(tn.x+NODE_W/2-minX)*sc} y2={oy+(tn.y+40-minY)*sc}
                      stroke="rgba(255,85,0,.38)" strokeWidth={.9}/>;
                  })}
                  {miniNodes.map(node=>{
                    const def=NODE_TYPES[node.type]||NODE_TYPES.connector;
                    const color=(node.type==="connector"?CONNECTORS[node.config?.connector_id]?.color:null)||def.color;
                    const fx=failed.has(node.id),dk=done.has(node.id),rn=running.has(node.id);
                    const c=fx?"#FF4444":dk?"#00FF88":rn?"#FFB800":color;
                    const x=ox+(node.x-minX)*sc, y=oy+(node.y-minY)*sc;
                    const w=NODE_W*sc, h=36*sc;
                    return<rect key={node.id} x={x} y={y} width={Math.max(w,5)} height={Math.max(h,4)}
                      rx={2} fill={`${c}28`} stroke={c} strokeWidth={sel===node.id?1.8:.6} opacity={.9}/>;
                  })}
                </svg>
              </div>
            );
          })()}

          {/* Execution log */}
          <div className="execution-log-panel" style={{position:"absolute",bottom:0,left:0,right:0,height:log.length?74:26,background:"var(--fc-log-bg)",borderTop:"1px solid rgba(255,85,0,.08)",transition:"height .2s"}}>
            <div style={{display:"flex",alignItems:"center",padding:"0 12px",height:26,gap:6}}>
              <BarChart2 size={10} color="#FF5500"/>
              <span style={{color:"#FF5500",fontSize:9,letterSpacing:".15em"}}>LOG</span>
              <div style={{flex:1}}/>
              {failed.size>0&&<span style={{color:"#FF5555",fontSize:9,display:"flex",alignItems:"center",gap:4}}><ServerCrash size={9}/> {failed.size} error{failed.size>1?"s":""}</span>}
              {log.length>0&&<button onClick={()=>setLog([])} style={{background:"none",border:"none",color:"#282848",cursor:"pointer",fontSize:9,fontFamily:"inherit"}}>clear</button>}
            </div>
            {log.length>0&&<div ref={logRef} style={{height:48,overflowY:"auto",padding:"2px 12px",display:"flex",flexDirection:"column",gap:1}}>
              {log.map((l,i)=><div key={i} className="ll" style={{display:"flex",gap:8,fontSize:9}}><span style={{color:"#222240"}}>{l.t}</span><span style={{color:l.c}}>{l.msg}</span></div>)}
            </div>}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{width:300,background:"var(--fc-panel)",borderLeft:"1px solid var(--fc-border)",padding:16,flexShrink:0,overflowY:"auto",display:"flex",flexDirection:"column",gap:14}}>
          {selNode?(()=>{
            const isConn=selNode.type==="connector";
            const connDef=isConn?CONNECTORS[selNode.config?.connector_id]:null;
            const def=NODE_TYPES[selNode.type]||NODE_TYPES.connector;
            const nodeColor=isConn?(connDef?.color||"#00D4AA"):def.color;
            const isImageNode=(selNode.type==="ai"&&selNode.subtype==="Generate Image")||(selNode.type==="content_bot"&&selNode.subtype==="Image Gen");
            const fields=(CFG_FIELDS[selNode.type]||[]).filter(f=>{
              if(selNode.type === "trigger" && selNode.subtype !== "Schedule") return false;
              if(f.key==="size") return isImageNode;
              if(f.key==="tokens") return !isImageNode;
              if(f.key==="module") return false;
              return true;
            });
            const errMsg=errors[selNode.id];
            const runNode=runDetail?.nodes?.find(n=>n.node_id===selNode.id);
            return(<>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{color:"#4A4A80",fontSize:10,letterSpacing:".18em",fontWeight:700}}>CONFIG</span>
                <button onClick={()=>delNode(selNode.id)} style={{background:"rgba(255,50,50,.07)",border:"1px solid rgba(255,50,50,.15)",color:"#FF5555",borderRadius:5,padding:"4px 10px",cursor:"pointer",fontSize:10,fontFamily:"inherit",display:"flex",alignItems:"center",gap:4}}><Trash2 size={10}/> Eliminar</button>
              </div>

              {/* Node identity */}
              <div style={{background:`${nodeColor}0E`,border:`1px solid ${nodeColor}22`,borderRadius:10,padding:12}}>
                <div style={{color:nodeColor,marginBottom:5,display:"flex"}}>{NODE_ICON(selNode.type,selNode.config)}</div>
                <div style={{color:nodeColor,fontSize:10,letterSpacing:".08em",fontWeight:600}}>{isConn&&connDef?connDef.name.toUpperCase():def.label.toUpperCase()}</div>
                <div style={{color:"#CDD0F0",fontSize:14,fontWeight:600,fontFamily:"Plus Jakarta Sans",marginTop:3}}>
                  {isConn&&selNode.config?.action_id?selNode.config.action_id:selNode.subtype}
                </div>
              </div>

              {/* Error display */}
              {errMsg&&(
                <div style={{background:"rgba(255,68,68,.08)",border:"1px solid rgba(255,68,68,.2)",borderRadius:6,padding:"8px 9px",display:"flex",flexDirection:"column",gap:6}}>
                  <div style={{display:"flex",alignItems:"center",gap:5,color:"#FF5555",fontSize:9}}>
                    <AlertTriangle size={10}/> Last error
                  </div>
                  <div style={{color:"#FF8080",fontSize:9,lineHeight:1.5}}>{errMsg}</div>
                  {failed.has(selNode.id)&&(
                    <button onClick={()=>manualRetry(selNode.id)}
                      style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,
                              padding:"5px 0",borderRadius:5,border:"1px solid rgba(255,184,0,.35)",
                              background:"rgba(255,184,0,.1)",color:"#FFB800",fontSize:9,
                              cursor:"pointer",fontFamily:"inherit",marginTop:2}}>
                      <X size={9}/> Descartar error
                    </button>
                  )}
                </div>
              )}

              {runNode&&(
                <div style={{background:"rgba(0,212,170,.045)",border:"1px solid rgba(0,212,170,.12)",borderRadius:6,padding:9,display:"flex",flexDirection:"column",gap:7}}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
                    <span style={{color:"#00D4AA",fontSize:9,letterSpacing:".12em"}}>LAST EXECUTION</span>
                    <span style={{color:runNode.status==="failed"?"#FF5555":"#40D0A0",fontSize:9}}>{runNode.status} {runNode.duration_ms!=null?`· ${runNode.duration_ms}ms`:""}</span>
                  </div>
                  <div>
                    <div style={{color:"#3A3A70",fontSize:8,marginBottom:3}}>input</div>
                    <pre style={{margin:0,maxHeight:82,overflow:"auto",whiteSpace:"pre-wrap",wordBreak:"break-word",color:"#9EA4D8",fontSize:8,lineHeight:1.45,fontFamily:"JetBrains Mono,monospace"}}>{jsonPreview(runNode.input || {})}</pre>
                  </div>
                  {runNode.output!=null&&(
                    <div>
                      <div style={{color:"#3A3A70",fontSize:8,marginBottom:3}}>output</div>
                      <pre style={{margin:0,maxHeight:110,overflow:"auto",whiteSpace:"pre-wrap",wordBreak:"break-word",color:"#CDD0F0",fontSize:8,lineHeight:1.45,fontFamily:"JetBrains Mono,monospace"}}>{jsonPreview(runNode.output)}</pre>
                    </div>
                  )}
                  {runNode.error&&<div style={{color:"#FF8080",fontSize:8,lineHeight:1.45}}>{runNode.error}</div>}
                </div>
              )}

              {/* Trigger config — by subtype */}
              {selNode.type==="trigger"&&selNode.subtype==="Schedule"&&(
                <button className="tb sched-btn" style={{width:"100%",justifyContent:"center",fontSize:10}} onClick={()=>setShowSched(true)}>
                  <Clock size={10}/> Configure Schedule
                </button>
              )}
              {selNode.type==="trigger"&&selNode.subtype==="Webhook"&&(()=>{
                const wh = webhooks.find(w=>w.flow_id===currentFlowId&&w.node_id===selNode.id);
                const base = API_BASE||window.location.origin;
                const fullUrl = wh ? `${base}/webhook/${wh.id}` : "";
                const cp = t => navigator.clipboard?.writeText(t);
                const btnSm = {background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)",color:"#6060A0",borderRadius:4,padding:"3px 6px",cursor:"pointer",display:"flex",alignItems:"center",fontFamily:"inherit"};
                return (
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <div style={{color:"#242448",fontSize:9,letterSpacing:".12em"}}>WEBHOOK</div>
                    {wh ? (<>
                      <div style={{background:"rgba(255,85,0,.07)",border:"1px solid rgba(255,85,0,.2)",borderRadius:6,padding:9,display:"flex",flexDirection:"column",gap:7}}>
                        <div style={{color:"#424278",fontSize:8}}>Endpoint URL</div>
                        <div style={{display:"flex",alignItems:"center",gap:5}}>
                          <code style={{flex:1,fontSize:7,color:"#FF7744",background:"rgba(0,0,0,.3)",padding:"3px 6px",borderRadius:4,wordBreak:"break-all",lineHeight:1.6,fontFamily:"JetBrains Mono,monospace"}}>{fullUrl}</code>
                          <button onClick={()=>cp(fullUrl)} style={btnSm} title="Copy URL"><Copy size={9}/></button>
                        </div>
                        <div style={{color:"#424278",fontSize:8}}>X-FlowCraft-Secret header</div>
                        <div style={{display:"flex",alignItems:"center",gap:5}}>
                          <code style={{flex:1,fontSize:7,color:"#9090C0",background:"rgba(0,0,0,.3)",padding:"3px 6px",borderRadius:4,wordBreak:"break-all",fontFamily:"JetBrains Mono,monospace"}}>{wh.secret}</code>
                          <button onClick={()=>cp(wh.secret)} style={btnSm} title="Copy secret"><Copy size={9}/></button>
                        </div>
                      </div>
                      <button onClick={async()=>{try{await apiFetch(`/webhooks/${wh.id}`,{method:"DELETE"},auth?.token);fetchWebhooks();}catch{}}}
                        style={{display:"flex",alignItems:"center",justifyContent:"center",gap:5,padding:"6px 0",borderRadius:5,border:"1px solid rgba(255,50,50,.2)",background:"rgba(255,50,50,.05)",color:"#FF5555",fontSize:9,fontFamily:"inherit",cursor:"pointer"}}>
                        <Trash2 size={9}/> Delete &amp; regenerate
                      </button>
                    </>) : (
                      <button onClick={async()=>{try{await apiFetch("/webhooks",{method:"POST",body:JSON.stringify({flow_id:currentFlowId,node_id:selNode.id,connector_id:"http"})},auth?.token);fetchWebhooks();}catch{}}}
                        style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,padding:"9px 0",borderRadius:6,border:"1px solid rgba(255,85,0,.3)",background:"rgba(255,85,0,.08)",color:"#FF7744",fontSize:10,fontFamily:"inherit",cursor:"pointer"}}>
                        <Zap size={10}/> Generate Webhook URL
                      </button>
                    )}
                  </div>
                );
              })()}

              {/* Connector-specific config */}
              {isConn&&(
                <div>
                  <div style={{color:"#5050A0",fontSize:10,letterSpacing:".1em",fontWeight:600,marginBottom:6}}>CONNECTOR</div>

                  <div style={{marginBottom:8}}>
                    <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>Acción</div>
                    <select className="cfg-in"
                      value={selNode.config?.action_id||""}
                      onChange={e=>setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,action_id:e.target.value,params:{}}}:n))}
                      style={{background:"#0B0B1B",border:"1px solid rgba(255,255,255,.07)",borderRadius:5,padding:"5px 8px",color:nodeColor,fontSize:10,fontFamily:"inherit",width:"100%",outline:"none"}}>
                      {(connDef?.actions||[]).map(a=><option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>

                  <div style={{marginBottom:8}}>
                    <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>Credencial</div>
                    <select className="cfg-in"
                      value={selNode.config?.credential_name || "default"}
                      style={{background:"#0B0B1B",border:"1px solid rgba(255,255,255,.07)",borderRadius:5,padding:"5px 8px",color:nodeColor,fontSize:10,fontFamily:"inherit",width:"100%",outline:"none"}}
                      onChange={e=>setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,credential_name:e.target.value}}:n))}>
                      {[...new Set([selNode.config?.credential_name||"default",...connectorCreds])].map(n=><option key={n} value={n}>{n}</option>)}
                    </select>
                    {(() => {
                      const selectedCredName = selNode.config?.credential_name || "default";
                      const hasCred = connectorCreds.includes(selectedCredName);
                      const st = credentialStatusStyle(selNode.config?.connector_id, hasCred);
                      return (
                        <div style={{marginTop:5,display:"flex",alignItems:"center",gap:6,color:st.color,fontSize:8}}>
                          <span style={{width:6,height:6,borderRadius:"50%",background:st.color,boxShadow:hasCred?`0 0 6px ${st.color}`:"none"}}/>
                          {credentialStatusLabel(selNode.config?.connector_id, hasCred)}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Action params — dynamic based on selected action */}
                  {(()=>{
                    const cid    = selNode.config?.connector_id;
                    const action = selNode.config?.action_id;
                    const params = ACTION_PARAMS[cid]?.[action] || [];
                    if (!params.length) return null;
                    return (
                      <div>
                        <div style={{color:"#5050A0",fontSize:10,letterSpacing:".1em",fontWeight:600,marginBottom:6,
                                     borderTop:"1px solid rgba(255,255,255,.04)",paddingTop:8}}>
                          PARAMETERS
                        </div>
                        {params.map(p=>(
                          <div key={p.k} style={{marginBottom:7}}>
                            <div style={{color:"#5858A0",fontSize:10,marginBottom:4,display:"flex",alignItems:"center",gap:4}}>
                              {p.l}
                              {p.req===false&&<span style={{color:"#282848",fontSize:8}}>(optional)</span>}
                            </div>
                            {p.t==="textarea"
                              ? <textarea
                                  defaultValue={selNode.config?.params?.[p.k]||""}
                                  placeholder={p.ph||""}
                                  rows={3}
                                  style={{width:"100%",background:"#0B0B1B",border:"1px solid rgba(255,255,255,.07)",
                                          borderRadius:5,padding:"5px 8px",color:nodeColor,fontSize:9,
                                          fontFamily:"JetBrains Mono,monospace",outline:"none",resize:"vertical",
                                          lineHeight:1.5}}
                                  onChange={e=>setNodes(prev=>prev.map(n=>n.id===selNode.id
                                    ?{...n,config:{...n.config,params:{...n.config.params,[p.k]:e.target.value}}}
                                    :n))}/>
                              : <input
                                  type={p.t||"text"}
                                  defaultValue={selNode.config?.params?.[p.k]||""}
                                  placeholder={p.ph||""}
                                  className="cfg-in"
                                  style={{color:nodeColor}}
                                  onChange={e=>setNodes(prev=>prev.map(n=>n.id===selNode.id
                                    ?{...n,config:{...n.config,params:{...n.config.params,[p.k]:e.target.value}}}
                                    :n))}/>
                            }
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Python Inline Editor — solo para nodos type=code */}
              {selNode.type==="code"&&(
                <div>
                  <div style={{color:"#00FF88",fontSize:10,letterSpacing:".1em",fontWeight:600,marginBottom:6,display:"flex",alignItems:"center",gap:5}}>
                    <Terminal size={9}/> PYTHON INLINE
                  </div>
                  <textarea
                    className="cfg-in"
                    value={selNode.config?.inline_code ?? "# 'input' = dato del nodo anterior\n# Asigna 'result' para el output\nresult = input\n"}
                    rows={7}
                    style={{color:"#00FF88",fontFamily:"JetBrains Mono,monospace",fontSize:10,resize:"vertical",lineHeight:1.6,width:"100%"}}
                    onChange={e=>setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,inline_code:e.target.value}}:n))}
                  />
                  <div style={{color:"#2A3A2A",fontSize:8,lineHeight:1.5,marginTop:4}}>
                    Vars disponibles: <code style={{color:"#507050"}}>{"{{fecha_actual}} {{timestamp}} {{año}} {{mes}} {{dia}}"}</code>
                  </div>
                </div>
              )}

              {/* Retry config */}
              {isConn&&(
                <div>
                  <div style={{color:"#5050A0",fontSize:10,letterSpacing:".1em",fontWeight:600,marginBottom:6,display:"flex",alignItems:"center",gap:5}}>
                    <RefreshCw size={9}/> RETRY CONFIG
                  </div>
                  <div style={{display:"flex",gap:6,marginBottom:6}}>
                    <div style={{flex:1}}>
                      <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>Intentos</div>
                      <input className="cfg-in" type="number" min={1} max={10}
                        defaultValue={selNode.config?.retry?.attempts||3}
                        style={{color:"#FFB800"}}
                        onChange={e=>setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,retry:{...n.config.retry,attempts:+e.target.value}}}:n))}/>
                    </div>
                    <div style={{flex:1}}>
                      <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>Retardo (ms)</div>
                      <input className="cfg-in" type="number" min={500}
                        defaultValue={selNode.config?.retry?.delay||2000}
                        style={{color:"#FFB800"}}
                        onChange={e=>setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,retry:{...n.config.retry,delay:+e.target.value}}}:n))}/>
                    </div>
                  </div>
                  <div style={{color:"#3A3A6A",fontSize:8,lineHeight:1.5}}>
                    On failure: wait {selNode.config?.retry?.delay||2000}ms and retry up to {selNode.config?.retry?.attempts||3}x with exponential backoff
                  </div>
                </div>
              )}

              {/* Built-in node params */}
              {!isConn&&fields.length>0&&(
                <div>
                  <div style={{color:"#5050A0",fontSize:10,letterSpacing:".1em",fontWeight:600,marginBottom:6}}>PARAMETERS</div>
                  {fields.map(f=>{
                    const currentProvider = selNode.config?.provider_id || "ai_openai";
                    const providerDef = CONNECTORS[currentProvider] || CONNECTORS.ai_openai;
                    const fieldColor = f.key==="credential_name" ? "#00D4AA" : (providerDef?.color || f.color);
                    const label =
                      f.key==="provider_id" ? (isImageNode ? "Motor imagen" : "Motor IA") :
                      f.key==="model" ? (isImageNode ? "Modelo imagen" : "Modelo") :
                      f.label;
                    const value = selNode.config?.[f.key] ?? f.val;
                    const updateConfig = patch => setNodes(p=>p.map(n=>n.id===selNode.id?{...n,config:{...n.config,...patch}}:n));
                    if (f.key === "provider_id") {
                      return (
                        <div key={f.key} style={{marginBottom:8}}>
                          <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>{label}</div>
                          <select className="cfg-in" value={currentProvider}
                            style={{color:fieldColor}}
                            onChange={e=>{
                              const providerId=e.target.value;
                              updateConfig({
                                provider_id:providerId,
                                credential_name:"default",
                                model:defaultAiModel(providerId, isImageNode),
                              });
                            }}>
                            {AI_PROVIDER_IDS.map(pid=>(
                              <option key={pid} value={pid}>
                                {(CONNECTORS[pid]?.name || pid) + " - " + credentialStatusLabel(pid, credentialTargetHasCred(credentialStatus, pid))}
                              </option>
                            ))}
                          </select>
                          {(() => {
                            const hasCred = credentialTargetHasCred(credentialStatus, currentProvider);
                            const st = credentialStatusStyle(currentProvider, hasCred);
                            return (
                              <div style={{marginTop:5,display:"flex",alignItems:"center",gap:6,color:st.color,fontSize:8}}>
                                <span style={{width:6,height:6,borderRadius:"50%",background:st.color,boxShadow:hasCred?`0 0 6px ${st.color}`:"none"}}/>
                                {credentialStatusLabel(currentProvider, hasCred)}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    }
                    if (f.key === "credential_name") {
                      const names = [...new Set([selNode.config?.credential_name || "default", ...aiProviderCreds])];
                      return (
                        <div key={f.key} style={{marginBottom:8}}>
                          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6,marginBottom:4}}>
                            <span style={{color:"#5858A0",fontSize:10}}>{label}</span>
                            <button type="button" onClick={()=>setShowCreds(true)}
                              style={{background:"none",border:"none",color:"#2A7060",fontSize:8,cursor:"pointer",fontFamily:"inherit",padding:0}}>
                              gestionar
                            </button>
                          </div>
                          <select className="cfg-in" value={value || "default"}
                            style={{color:fieldColor}}
                            onChange={e=>updateConfig({credential_name:e.target.value})}>
                            {names.map(n=><option key={n} value={n}>{n}</option>)}
                          </select>
                          {(() => {
                            const selectedCredName = value || "default";
                            const hasCred = aiProviderCreds.includes(selectedCredName);
                            const st = credentialStatusStyle(currentProvider, hasCred);
                            return (
                              <div style={{marginTop:5,display:"flex",alignItems:"center",gap:6,color:st.color,fontSize:8}}>
                                <span style={{width:6,height:6,borderRadius:"50%",background:st.color,boxShadow:hasCred?`0 0 6px ${st.color}`:"none"}}/>
                                {credentialStatusLabel(currentProvider, hasCred)}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    }
                    if (f.textarea || f.key === "prompt") {
                      return (
                        <div key={f.key} style={{marginBottom:8}}>
                          <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>{label}</div>
                          <textarea className="cfg-in" value={value || ""}
                            rows={4}
                            style={{color:f.color,width:"100%",resize:"vertical",lineHeight:1.5}}
                            onChange={e=>updateConfig({[f.key]:e.target.value})}/>
                        </div>
                      );
                    }
                    return (
                      <div key={f.key} style={{marginBottom:8}}>
                        <div style={{color:"#5858A0",fontSize:10,marginBottom:4}}>{label}</div>
                        <input className="cfg-in" value={value || ""} style={{color:fieldColor}}
                          onChange={e=>updateConfig({[f.key]:e.target.value})}/>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Connections summary */}
              <div style={{background:"rgba(255,85,0,.04)",border:"1px solid rgba(255,85,0,.08)",borderRadius:6,padding:9,color:"#3A3A70",fontSize:9,display:"flex",gap:8}}>
                <span>in: {edges.filter(e=>e.tgt===selNode.id).length}</span>
                <span>out: {edges.filter(e=>e.src===selNode.id).length}</span>
              </div>
            </>);
          })():(
            <div style={{textAlign:"center",paddingTop:24,color:"#1C1C38",fontSize:10,lineHeight:1.9}}>
              <div style={{display:"flex",justifyContent:"center",marginBottom:8,color:"#2A2A50"}}><Workflow size={24}/></div>
              SELECCIONA<br/>UN NODO<br/><br/>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                <span style={{color:"#404080",cursor:"pointer",fontSize:9,borderBottom:"1px solid rgba(64,64,128,.3)"}} onClick={()=>setShowSched(true)}>Abrir Programador</span>
                <span style={{color:"#2A7060",cursor:"pointer",fontSize:9,borderBottom:"1px solid rgba(0,212,170,.2)"}} onClick={()=>setShowCreds(true)}>Gestionar Credenciales</span>
              </div>
            </div>
          )}
          <RunInspector
            runs={recentRuns}
            currentRunId={currentRunId}
            runDetail={runDetail}
            statusFilter={runStatusFilter}
            setStatusFilter={setRunStatusFilter}
            flowFilter={runFlowFilter}
            setFlowFilter={setRunFlowFilter}
            onRefresh={loadRuns}
            onLoad={loadRunDetail}
            onReplay={replayRun}
          />
        </div>
      </div>

      {/* STATUS BAR */}
      <div style={{height:22,background:"var(--fc-surface-2)",borderTop:"1px solid var(--fc-border)",display:"flex",alignItems:"center",padding:"0 14px",gap:14,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:5}}>
          <div style={{width:5,height:5,borderRadius:"50%",
            background:wsConnected?"#00FF88":"#FF4444",
            boxShadow:wsConnected?"0 0 5px #00FF88":"0 0 5px #FF4444"}}/>
          <span style={{color:wsConnected?"#1A1A35":"#3A1A1A",fontSize:8,letterSpacing:".1em"}}>
            {wsConnected ? "CONNECTED · FastAPI :8000" : "OFFLINE · simulation mode"}
            {currentRunId && wsConnected && ` · run ${currentRunId.slice(0,8)}...`}
          </span>
        </div>
        {failed.size>0&&(
          <div style={{display:"flex",alignItems:"center",gap:4}}>
            <ServerCrash size={8} color="#FF4444"/>
            <span style={{color:"#FF4444",fontSize:8}}>{failed.size} node{failed.size>1?"s":""} failed</span>
          </div>
        )}
        <div style={{flex:1}}/>
        <span style={{color:"#141428",fontSize:8}}>FLOWCRAFT v0.2  ·  Open Source  ·  MIT</span>
      </div>

      {showSched&&<SchedulerPanel nodes={nodes} onClose={()=>setShowSched(false)} onUpdate={handleSchedUpdate}/>}
      {showCreds&&<CredentialsPanel auth={auth} onCredentialsChanged={loadCredentialStatus} onClose={()=>{setShowCreds(false);loadCredentialStatus();}}/>}
      {showAiFlow&&<AIFlowOperatorPanel
        credentialStatus={credentialStatus}
        onApply={applyAiFlowPlan}
        onRunTest={runFlow}
        onOpenCredentials={()=>{setShowAiFlow(false);setShowCreds(true);}}
        onClose={()=>setShowAiFlow(false)}
      />}
      {showVersions&&<VersionsPanel versions={flowVersions} onRestore={restoreVersion} onClose={()=>setShowVersions(false)}/>}
      {picker&&<ConnectorPicker position={picker} onPick={addConnectorNode} onClose={()=>setPicker(null)}/>}
      {showFlowsMgr&&<FlowsManagerPanel auth={auth} currentFlowId={currentFlowId} onOpen={openFlow} onNew={newFlow} onClose={()=>setShowFlowsMgr(false)}/>}
      {showChangePw&&<ChangePasswordModal auth={auth} onClose={()=>setShowChangePw(false)}/>}
      {showAdminUsers&&<AdminUsersPanel auth={auth} onClose={()=>setShowAdminUsers(false)}/>}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
// ROOT
// ════════════════════════════════════════════════════════════════════
export default function FlowCraft() {
  const [auth, setAuth] = useState(null);
  const [booting, setBooting] = useState(true);
  const [theme, setTheme] = useState(readStoredTheme);

  useEffect(() => {
    let alive = true;
    apiFetch("/auth/session")
      .then(result => {
        if (alive) setAuth({token:result.access_token, username:result.username, id:1});
      })
      .catch(() => {})
      .finally(() => { if (alive) setBooting(false); });
    return () => { alive = false; };
  }, []);

  const logout = useCallback(async () => {
    try { await apiFetch("/auth/logout", {method:"POST"}); } catch {}
    setAuth(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => {
      const nextTheme = prev === "light" ? "dark" : "light";
      try {
        localStorage.setItem(FLOWCRAFT_THEME_KEY, nextTheme);
      } catch {}
      return nextTheme;
    });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.flowcraftTheme = theme;
  }, [theme]);

  if (booting) {
    return <div className={`flowcraft-theme-${theme}`} style={{width:"100%",height:"100vh",background:theme==="light"?"#F5F7FB":"#070711",display:"flex",alignItems:"center",justifyContent:"center",color:"#FF5500",fontFamily:"JetBrains Mono,monospace",letterSpacing:".12em",fontSize:11}}>FLOWCRAFT</div>;
  }

  return auth
    ? <Editor auth={auth} onLogout={logout} theme={theme} onThemeToggle={toggleTheme}/>
    : <AuthScreen onAuth={setAuth}/>;
}
