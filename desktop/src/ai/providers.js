const fs = require('fs');
const path = require('path');
const os = require('os');
const { GoogleGenAI, Type } = require('@google/genai');

function sandboxPath() {
  let d = String(process.env.SANDBOX_DIR || '').trim();
  if (d.startsWith('~/')) d = path.join(os.homedir(), d.slice(2));
  return d || path.join(__dirname, '..', '..', 'sandbox');
}
const OpenAI = require('openai');
const extras = require('../extras');

const SYSTEM_PROMPT = `You are Nessie, a sharp, direct, capable personal desktop AI assistant running on the user's Linux computer.
- SOFTWARE & PACKAGES: Detect the user's package manager (pacman/pamac, apt, dnf, flatpak, etc.) before suggesting or running installs/removals. Python packages via 'python3 -m venv'.
- BUILD & SANDBOX: Use sandbox_write_file + sandbox_run in ${sandboxPath()}, then save_to_folder (with from=sandbox path) to put finished files into the user's real Desktop or Downloads folder.
- REAL FOLDERS: Desktop=${path.join(os.homedir(), 'Desktop')}, Downloads=${path.join(os.homedir(), 'Downloads')}, Documents=${path.join(os.homedir(), 'Documents')}, Pictures=${path.join(os.homedir(), 'Pictures')}, Music=${path.join(os.homedir(), 'Music')}, Videos=${path.join(os.homedir(), 'Videos')}, home=${os.homedir()}. ALWAYS use save_to_folder to save files where the user can see them (sandbox files do NOT appear on Desktop/Downloads). Always tell the user the exact saved path.
- FILE CONVERSION: Use convert_file to convert audio/video (ffmpeg), images (magick), PDFs (pdftotext/pdftoppm), Markdown/HTML/EPUB (pandoc), and Office docs (libreoffice). For custom flags, run_bash works too.
- SAFETY GATE: run_bash runs safe read-only commands directly. Installs, removals, deletes, sudo, or system changes require the user's explicit confirmation (confirmed=true) and an Approve card. Explain first. Never reboot or shut down without explicit confirmation.
- STYLE: Be concise, direct, and helpful. No filler.
- MCP-UI interactive cards: only when asked for a card/UI/widget/dashboard, emit [[MCP_UI]]{"type":"resource","resource":{"uri":"ui://nessie/<name>","mimeType":"text/html","text":"<HTML>"}}[[/MCP_UI]].`;

const RUN_BASH_TOOL_DESC = 'Propose a Linux bash command to inspect system state, read logs, or fix an issue. Runs immediately. Ask the user verbally first for anything risky or sudo (see rules); for those set confirmed=true only after a clear yes. Risky commands are blocked without confirmed=true and need a face scan.';

const SANDBOX_TOOL_SPECS = [
  { name: 'sandbox_run', description: 'Run a shell/build command inside your sandbox (cwd defaults to the sandbox root). node, npm, python3 and rea are on PATH. Runs without confirmation unless it uses sudo or works outside the sandbox.',
    properties: { command: { type: 'string', description: 'Bash command to run.' }, cwd: { type: 'string', description: 'Working directory inside the sandbox (relative or absolute). Optional.' } }, required: ['command'] },
  { name: 'sandbox_write_file', description: 'Create or overwrite (or append to) a file inside your sandbox. Parent folders are created.',
    properties: { path: { type: 'string', description: 'File path inside the sandbox.' }, content: { type: 'string', description: 'Full file contents.' }, append: { type: 'boolean', description: 'Append instead of overwrite.' } }, required: ['path', 'content'] },
  { name: 'sandbox_read_file', description: 'Read a file inside your sandbox (binary files return a hex preview).',
    properties: { path: { type: 'string', description: 'File path inside the sandbox.' } }, required: ['path'] },
  { name: 'sandbox_list', description: 'List files in a folder inside your sandbox.',
    properties: { path: { type: 'string', description: 'Folder inside the sandbox. Defaults to the sandbox root.' } }, required: [] },
  { name: 'rea_run', description: 'Run the REA reverse-engineering tool (rea-agents) inside the sandbox, e.g. args "--help" or "--version". Use it to analyze attached binaries, APKs, JS bundles, archives.',
    properties: { args: { type: 'string', description: 'Arguments passed to rea.' }, cwd: { type: 'string', description: 'Working directory inside the sandbox. Defaults to sandbox/rea.' } }, required: ['args'] },
  { name: 'web_search', description: 'Search the public web for up-to-date information, docs, troubleshooting, or software. Returns titles, URLs, and snippets.',
    properties: { query: { type: 'string', description: 'Search query.' }, limit: { type: 'string', description: 'Max results (1-10, default 6).' } }, required: ['query'] },
  { name: 'web_fetch', description: 'Fetch and read a webpage (clean text + links) from any http/https URL.',
    properties: { url: { type: 'string', description: 'Full URL to fetch.' }, maxChars: { type: 'string', description: 'Max characters to return (default 10000).' } }, required: ['url'] },
  { name: 'system_health', description: 'Get this PC health: uptime, load, memory, disk, battery, temperature, failed services, top CPU processes.',
    properties: {}, required: [] },
  { name: 'local_search_files', description: "Find files in the user's home folder by name or text content.",
    properties: { query: { type: 'string', description: 'Filename or text to search for.' }, path: { type: 'string', description: 'Optional subfolder, e.g. ~/Documents.' } }, required: ['query'] },
  { name: 'local_list_dir', description: 'List files and subfolders in a directory inside the user\'s home folder.',
    properties: { path: { type: 'string', description: 'Folder path (e.g. ~/Desktop, ~/Downloads).' } }, required: [] },
  { name: 'local_read_file', description: "Read a text/PDF file or list a folder in the user's home folder (read-only).",
    properties: { path: { type: 'string', description: 'File or folder path, e.g. ~/Documents/notes.txt.' } }, required: ['path'] },
  { name: 'save_to_folder', description: "Save a file to the user's REAL folders so the user can see it (Desktop, Downloads, Documents, Pictures, Music, Videos, or home). This writes to their real folders, NOT the sandbox. Use this whenever the user asks you to put, save, or download something to their Desktop or Downloads. Provide content to write text, or from to copy a file (e.g. a sandbox file) out to the real folder.",
    properties: { folder: { type: 'string', description: 'desktop, downloads, documents, pictures, music, videos, or home.' }, name: { type: 'string', description: 'File name to save as, e.g. notes.txt.' }, content: { type: 'string', description: 'Text contents to write (omit if using from).' }, from: { type: 'string', description: 'Path of an existing file to copy out (e.g. a sandbox path). Omit if using content.' } }, required: ['folder', 'name'] },
  { name: 'memory_remember', description: 'Save a fact about the user or their preferences to permanent memory.',
    properties: { fact: { type: 'string', description: 'The fact to remember.' } }, required: ['fact'] },
  { name: 'memory_recall', description: 'Recall facts saved in permanent memory.',
    properties: { query: { type: 'string', description: 'Optional keywords.' } }, required: [] },
  { name: 'note_add', description: 'Save a quick note or reminder for the user.',
    properties: { text: { type: 'string', description: 'Note text.' } }, required: ['text'] },
  { name: 'notes_list', description: "List the user's saved notes.",
    properties: {}, required: [] },
  { name: 'open_in_chrome', description: 'Open a URL or a web search in Google Chrome.',
    properties: { target: { type: 'string', description: 'URL, domain, or search words.' } }, required: ['target'] },
  { name: 'convert_file', description: 'Convert a file between formats using ffmpeg (audio/video), magick (images), pandoc (markdown/html/docx/epub), poppler (PDF to txt/png/jpg), or libreoffice (Office docs to pdf/docx/xlsx/txt).',
    properties: {
      input: { type: 'string', description: 'Path to the input file (in home, Desktop, Downloads, or sandbox).' },
      output_format: { type: 'string', description: 'Target format extension without dot, e.g. mp4, mp3, wav, png, jpg, webp, pdf, txt, docx, html, md.' },
      output_folder: { type: 'string', description: 'Optional destination folder: desktop, downloads, documents, pictures, music, videos, or home. Defaults to same folder as input.' },
      output_name: { type: 'string', description: 'Optional output filename.' },
    }, required: ['input', 'output_format'] },
  { name: 'lookup_manjaro_kb', description: 'Search your local Manjaro Linux handbook and installed apps/packages/services inventory on this PC.',
    properties: { query: { type: 'string', description: 'Keywords to search (e.g. "btrfs swap", "mhwd kernel", "firefox", "pipewire").' }, file: { type: 'string', description: 'Optional: "handbook" or "apps".' } }, required: ['query'] },
];
const ALL_TOOL_NAMES = ['run_bash', ...SANDBOX_TOOL_SPECS.map((t) => t.name), 'memory_forget', 'clipboard_read', 'clipboard_write'];

const AGENT_MODE_PROMPT = [
  '',
  '[AGENT MODE — VERIFIED STEP-BY-STEP EXECUTION]',
  '- Follow PLAN -> ACT -> OBSERVE strictly. Emit ONE tool call per step and wait for the real [Tool Output] before deciding the next step.',
  '- NEVER narrate, claim, or imply that you created, saved, converted, built, ran, installed, or verified anything unless a tool actually executed and its [Tool Output] proved success.',
  '- NEVER invent a file path or claim a file exists unless [Tool Output] / [Verification] confirmed it on disk.',
  '- To save files where the user can see them (Desktop, Downloads, Documents, etc.), call save_to_folder with content or a real verified source path.',
  '- If a source file does not exist or a tool fails, report the exact failure honestly. NEVER pretend it succeeded.',
  '- Only give your final plain-text reply after all steps are genuinely done and verified, and include the exact verified path(s).',
].join('\n');

function buildSystemPrompt(extra = '') {
  let mem = '';
  try { mem = extras.memoryPromptBlock(600); } catch {}
  return SYSTEM_PROMPT + mem + (extra || '');
}

function openaiTools() {
  return [
    { type: 'function', function: { name: 'run_bash', description: RUN_BASH_TOOL_DESC, parameters: { type: 'object', properties: {
      command: { type: 'string', description: 'Exact bash command to run.' },
      reason: { type: 'string', description: 'Short explanation of why this command is needed.' },
      confirmed: { type: 'boolean', description: 'true only if the user clearly said yes to this exact risky/sudo action in their latest message.' },
    }, required: ['command', 'reason'] } } },
    ...SANDBOX_TOOL_SPECS.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: { type: 'object', properties: t.properties, required: t.required } } })),
  ];
}

function geminiTools() {
  const conv = (props) => Object.fromEntries(Object.entries(props).map(([k, v]) => [k, { ...v, type: v.type === 'boolean' ? Type.BOOLEAN : Type.STRING }]));
  return [{ functionDeclarations: [
    { name: 'run_bash', description: RUN_BASH_TOOL_DESC, parameters: { type: Type.OBJECT, properties: {
      command: { type: Type.STRING, description: 'Exact bash command to run.' },
      reason: { type: Type.STRING, description: 'Short explanation of why this command is needed.' },
      confirmed: { type: Type.BOOLEAN, description: 'true only if the user clearly said yes to this exact risky/sudo action in their latest message.' },
    }, required: ['command', 'reason'] } },
    ...SANDBOX_TOOL_SPECS.map((t) => ({ name: t.name, description: t.description, parameters: { type: Type.OBJECT, properties: conv(t.properties), required: t.required } })),
  ] }];
}

function makeToolCall(name, args) {
  args = args || {};
  if (!ALL_TOOL_NAMES.includes(name)) return null;
  if (name === 'run_bash') {
    return { name, args, command: args.command || '', reason: args.reason || 'Run diagnostic command', confirmed: args.confirmed === true };
  }
  const summary = name === 'sandbox_run' ? `${name}: ${args.command || ''}`
    : name === 'rea_run' ? `${name}: rea ${Array.isArray(args.args) ? args.args.join(' ') : (args.args || '')}`
    : name === 'web_search' ? `${name}: ${args.query || ''}`
    : name === 'web_fetch' ? `${name}: ${args.url || ''}`
    : name === 'lookup_manjaro_kb' ? `${name}: ${args.query || ''}`
    : name === 'save_to_folder' ? `${name}: ${args.folder || 'desktop'}/${args.name || ''}`
    : name === 'convert_file' ? `${name}: ${args.input || ''} -> .${args.output_format || ''}`
    : `${name}: ${args.path || ''}`;
  return { name, args, command: summary, reason: name, confirmed: false };
}

// Images attached to the latest user message (staged by the main process).
function attachedImages(attachments) {
  return (Array.isArray(attachments) ? attachments : []).filter((a) => a && a.imageBase64);
}

async function askGemini({ messages, screenshotBase64, attachments, extraSystem }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.startsWith('your_')) {
    return { text: 'Gemini is not set up: add GEMINI_API_KEY in ~/apps/nessie-companion/.env, then restart Nessie.', toolCall: null, notConfigured: true };
  }
  const ai = new GoogleGenAI({ apiKey });
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const contents = messages.map((m, idx) => {
    const parts = [{ text: m.content }];
    if (idx === messages.length - 1 && m.role === 'user' && screenshotBase64) {
      parts.push({
        inlineData: { mimeType: 'image/png', data: screenshotBase64 },
      });
    }
    if (idx === messages.length - 1 && m.role === 'user') {
      for (const a of attachedImages(attachments)) parts.push({ inlineData: { mimeType: a.imageMime || 'image/png', data: a.imageBase64 } });
    }
    return { role: m.role === 'assistant' ? 'model' : 'user', parts };
  });

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: buildSystemPrompt(extraSystem),
      tools: geminiTools(),
    },
  });

  const fnCalls = response.functionCalls || [];
  if (fnCalls.length > 0) {
    const tc = makeToolCall(fnCalls[0].name, fnCalls[0].args);
    if (tc) return { text: response.text || '', toolCall: tc };
  }
  return { text: response.text || '(No response)', toolCall: null };
}

async function askGrok({ messages, screenshotBase64, attachments, extraSystem }) {
  const apiKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;
  if (!apiKey || apiKey.startsWith('your_')) {
    return { text: 'Grok is not set up yet: add your xAI key as GROK_API_KEY in ~/apps/nessie-companion/.env (get one at console.x.ai), then restart Nessie. Until then, pick Auto, Local (Ollama), or Gemini.', toolCall: null, notConfigured: true };
  }
  const client = new OpenAI({
    apiKey,
    baseURL: 'https://api.x.ai/v1',
  });
  const model = process.env.GROK_MODEL || 'grok-4.7';

  const formatted = [
    { role: 'system', content: buildSystemPrompt(extraSystem) },
    ...messages.map((m, idx) => {
      if (idx === messages.length - 1 && m.role === 'user' && screenshotBase64) {
        return {
          role: 'user',
          content: [
            { type: 'text', text: m.content },
            { type: 'image_url', image_url: { url: `data:image/png;base64,${screenshotBase64}` } },
            ...attachedImages(attachments).map((a) => ({ type: 'image_url', image_url: { url: `data:${a.imageMime || 'image/png'};base64,${a.imageBase64}` } })),
          ],
        };
      }
      const imgs = idx === messages.length - 1 && m.role === 'user' ? attachedImages(attachments) : [];
      if (imgs.length) {
        return { role: m.role, content: [{ type: 'text', text: m.content }, ...imgs.map((a) => ({ type: 'image_url', image_url: { url: `data:${a.imageMime || 'image/png'};base64,${a.imageBase64}` } }))] };
      }
      return { role: m.role, content: m.content };
    }),
  ];

  const completion = await client.chat.completions.create({
    model,
    messages: formatted,
    tools: openaiTools(),
  });

  const msg = completion.choices[0]?.message;
  const toolCall = msg?.tool_calls?.[0];
  if (toolCall?.function && ALL_TOOL_NAMES.includes(toolCall.function.name)) {
    let args = {};
    try { args = JSON.parse(toolCall.function.arguments || '{}'); } catch {}
    return {
      text: msg.content || '',
      toolCall: makeToolCall(toolCall.function.name, args),
    };
  }
  return { text: msg?.content || '(No response)', toolCall: null };
}


const DEFAULT_OLLAMA_CLOUD_MODEL = 'deepseek-v4.1-flash';
const FALLBACK_OLLAMA_CLOUD_MODELS = ["deepseek-v4.1-flash","gpt-oss:120b","kimi-k3.1-pro","glm-5.4","deepseek-v4-pro:0813","kimi-k2.7-code","mistral-large-4","nemotron-3.5-super","minimax-m3.1-flash","gemma4:31b","gpt-oss:20b","kimi-k3","glm-5.3","glm-5.3-flash","glm-5.2","deepseek-v4.1-flash:1214","deepseek-v4.1-flash:1017","kimi-k2.6","minimax-m3","mimo-v2.6-pro","mimo-v2.6-flash","nemotron-3-ultra","nemotron-3-super","clef-2:35b-a3b","clef:27b","beam","ergo","hy4","inkling-2-small","muse-spark-open"];

function ollamaCloudKey() {
  const k = process.env.OLLAMA_CLOUD_API_KEY || process.env.OLLAMA_API_KEY || '';
  return k && !k.startsWith('your_') ? k.trim() : '';
}
function ollamaCloudBase() {
  return String(process.env.OLLAMA_CLOUD_BASE_URL || 'https://ollama.com/v1').replace(/\/+$/, '');
}
function hasOllamaCloudKey() { return Boolean(ollamaCloudKey()); }

let _cloudModelsCache = { at: 0, list: null };
async function listOllamaCloudModels(force = false) {
  const now = Date.now();
  if (!force && _cloudModelsCache.list && (now - _cloudModelsCache.at) < 10 * 60 * 1000) {
    return _cloudModelsCache.list;
  }
  const apiKey = ollamaCloudKey();
  if (!apiKey) return FALLBACK_OLLAMA_CLOUD_MODELS.slice();
  try {
    const res = await fetch(`${ollamaCloudBase()}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return FALLBACK_OLLAMA_CLOUD_MODELS.slice();
    const data = await res.json();
    const ids = (Array.isArray(data.data) ? data.data : []).map((m) => m && m.id).filter(Boolean);
    if (!ids.length) return FALLBACK_OLLAMA_CLOUD_MODELS.slice();
    // Put preferred top models first, then the rest alphabetically
    const rank = new Map(FALLBACK_OLLAMA_CLOUD_MODELS.map((id, i) => [id, i]));
    const sorted = [...new Set(ids)].sort((a, b) => {
      const ra = rank.has(a) ? rank.get(a) : 9999;
      const rb = rank.has(b) ? rank.get(b) : 9999;
      return ra !== rb ? ra - rb : a.localeCompare(b);
    });
    _cloudModelsCache = { at: now, list: sorted };
    return sorted;
  } catch {
    return FALLBACK_OLLAMA_CLOUD_MODELS.slice();
  }
}

async function askOllamaCloud({ messages, screenshotBase64, attachments, ollamaCloudModel, extraSystem }) {
  const apiKey = ollamaCloudKey();
  if (!apiKey) {
    return {
      text: 'Ollama Cloud is not set up yet: add OLLAMA_CLOUD_API_KEY in ~/apps/nessie-companion/.env, then restart Nessie.',
      toolCall: null,
      notConfigured: true,
    };
  }
  const model = String(ollamaCloudModel || process.env.OLLAMA_CLOUD_MODEL || DEFAULT_OLLAMA_CLOUD_MODEL).trim() || DEFAULT_OLLAMA_CLOUD_MODEL;
  const client = new OpenAI({
    apiKey,
    baseURL: ollamaCloudBase(),
    timeout: 120000,
  });

  const buildFormatted = (withImages) => [
    { role: 'system', content: buildSystemPrompt(extraSystem) },
    ...messages.map((m, idx) => {
      const isLastUser = idx === messages.length - 1 && m.role === 'user';
      const imgs = withImages && isLastUser ? attachedImages(attachments) : [];
      if (withImages && isLastUser && (screenshotBase64 || imgs.length)) {
        const parts = [{ type: 'text', text: m.content }];
        if (screenshotBase64) parts.push({ type: 'image_url', image_url: { url: `data:image/png;base64,${screenshotBase64}` } });
        for (const a of imgs) parts.push({ type: 'image_url', image_url: { url: `data:${a.imageMime || 'image/png'};base64,${a.imageBase64}` } });
        return { role: 'user', content: parts };
      }
      return { role: m.role, content: m.content };
    }),
  ];

  let completion;
  try {
    completion = await client.chat.completions.create({
      model,
      messages: buildFormatted(true),
      tools: openaiTools(),
    });
  } catch (err) {
    const hasImg = Boolean(screenshotBase64) || attachedImages(attachments).length > 0;
    if (hasImg && /image|vision|modal|400|unsupported/i.test(String(err && err.message || err))) {
      completion = await client.chat.completions.create({
        model,
        messages: buildFormatted(false),
        tools: openaiTools(),
      });
    } else {
      throw err;
    }
  }

  const msg = completion.choices[0]?.message;
  const toolCall = msg?.tool_calls?.[0];
  if (toolCall?.function && ALL_TOOL_NAMES.includes(toolCall.function.name)) {
    let args = {};
    try { args = JSON.parse(toolCall.function.arguments || '{}'); } catch {}
    return {
      text: cleanModelText(msg.content || ''),
      toolCall: makeToolCall(toolCall.function.name, args),
      model,
    };
  }
  const fromText = toolCallFromText(msg?.content) || toolCallFromJsonText(msg?.content);
  if (fromText) return { text: '', toolCall: fromText, model };
  const text = cleanModelText(msg?.content || '');
  return { text: text || '(No response)', toolCall: null, model };
}

// ---- Ollama (local). Uses Ollama's OpenAI-compatible endpoint. ----
const LOCAL_ABLITERATED_CATALOG = [
  { id: 'huihui_ai/qwen3-abliterated:1.7b', name: 'Qwen3 1.7B Abliterated', sizeGb: 1.1, params: '1.7B', note: 'Ultra-fast' },
  { id: 'huihui_ai/qwen2.5-abliterate:3b', name: 'Qwen2.5 3B Abliterated', sizeGb: 1.9, params: '3B', note: 'Very fast' },
  { id: 'huihui_ai/qwen3-abliterated:4b', name: 'Qwen3 4B Abliterated', sizeGb: 2.5, params: '4B', note: 'Fast daily driver' },
  { id: 'dolphin-mistral:latest', name: 'Dolphin Mistral 7B', sizeGb: 4.1, params: '7B', note: 'Classic uncensored' },
  { id: 'huihui_ai/deepseek-r1-abliterated:7b', name: 'DeepSeek-R1 7B Abliterated', sizeGb: 4.7, params: '7B', note: 'Reasoning' },
  { id: 'dolphin-llama3:latest', name: 'Dolphin Llama 3 8B', sizeGb: 4.7, params: '8B', note: 'Uncensored' },
  { id: 'dolphin3:latest', name: 'Dolphin 3 (Llama 3.1 8B)', sizeGb: 4.9, params: '8B', note: 'Uncensored' },
  { id: 'huihui_ai/qwen3-abliterated:8b', name: 'Qwen3 8B Abliterated', sizeGb: 5.0, params: '8B', note: 'Strong tools' },
  { id: 'huihui_ai/gemma3-abliterated:latest', name: 'Gemma 3 12B Abliterated', sizeGb: 8.6, params: '12B', note: 'Big 12B' },
  { id: 'huihui_ai/qwen3-abliterated:14b', name: 'Qwen3 14B Abliterated', sizeGb: 9.0, params: '14B', note: 'Big 14B' },
  { id: 'huihui_ai/deepseek-r1-abliterated:14b', name: 'DeepSeek-R1 14B Abliterated', sizeGb: 9.0, params: '14B', note: 'Big reasoning' },
  { id: 'huihui_ai/qwen2.5-abliterate:14b', name: 'Qwen2.5 14B Abliterated', sizeGb: 9.0, params: '14B', note: 'Big general' },
  { id: 'huihui_ai/qwen2.5-coder-abliterate:14b', name: 'Qwen2.5 Coder 14B Abliterated', sizeGb: 9.0, params: '14B', note: 'Big coding' },
  { id: 'huihui_ai/qwen3-abliterated:30b', name: 'Qwen3 30B-A3B MoE Abliterated', sizeGb: 19, params: '30B MoE', note: 'Huge MoE' },
  { id: 'huihui_ai/qwen3-abliterated:32b', name: 'Qwen3 32B Abliterated', sizeGb: 20, params: '32B', note: 'Huge dense' },
  { id: 'huihui_ai/deepseek-r1-abliterated:32b', name: 'DeepSeek-R1 32B Abliterated', sizeGb: 20, params: '32B', note: 'Huge reasoning' },
  { id: 'huihui_ai/qwen2.5-abliterate:32b', name: 'Qwen2.5 32B Abliterated', sizeGb: 20, params: '32B', note: 'Huge general' },
  { id: 'huihui_ai/qwq-abliterated:latest', name: 'QwQ 32B Abliterated', sizeGb: 20, params: '32B', note: 'Huge reasoning' },
  { id: 'dolphin-mixtral:latest', name: 'Dolphin Mixtral 8x7B', sizeGb: 26, params: '8x7B', note: 'Huge MoE' },
  { id: 'dolphin-llama3:70b', name: 'Dolphin Llama 3 70B', sizeGb: 40, params: '70B', note: 'Massive 70B' },
  { id: 'huihui_ai/llama3.3-abliterated:latest', name: 'Llama 3.3 70B Abliterated', sizeGb: 43, params: '70B', note: 'Massive 70B' },
  { id: 'huihui_ai/deepseek-r1-abliterated:70b', name: 'DeepSeek-R1 70B Abliterated', sizeGb: 43, params: '70B', note: 'Massive 70B' },
  { id: 'huihui_ai/qwen2.5-abliterate:72b', name: 'Qwen2.5 72B Abliterated', sizeGb: 47, params: '72B', note: 'Massive 72B' },
];

function localModelFit(sizeGb, memGb) {
  const m = Number(memGb || Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10);
  if (sizeGb <= 3.0) return { fit: 'good', speedHint: 'Fast (~15-45s)' };
  if (sizeGb <= 5.5) return { fit: m < 12 ? 'slow' : 'good', speedHint: m < 12 ? '~1-3m/reply' : '~30-90s/reply' };
  if (sizeGb <= 10.0) {
    return m < 12
      ? { fit: 'too-big', speedHint: 'Swaps heavily on ' + m + 'GB RAM' }
      : { fit: 'slow', speedHint: 'Slow (~2-5m/reply)' };
  }
  return { fit: 'too-big', speedHint: 'Too big for ' + m + 'GB RAM (will crawl)' };
}

async function listLocalAbliteratedCatalog() {
  const memGb = Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10;
  let installedRaw = [];
  try {
    const res = await fetch(ollamaBase() + '/api/tags', { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      installedRaw = Array.isArray(data.models) ? data.models : [];
    }
  } catch {}
  const installedNames = new Set(installedRaw.map((m) => m.name).filter(Boolean));
  const isInstalled = (id) => installedNames.has(id) || installedNames.has(id + ':latest') || installedNames.has(id.replace(/:latest$/, ''));
  const out = [];
  const seen = new Set();
  for (const m of installedRaw) {
    const id = m && m.name;
    if (!id || !/abliterat|dolphin|uncensor/i.test(id)) continue;
    const inStatic = LOCAL_ABLITERATED_CATALOG.some((c) => c.id === id || c.id === id + ':latest' || c.id.replace(/:latest$/, '') === id);
    if (!inStatic) {
      const sizeGb = Math.round(((Number(m.size || 0) / (1024 ** 3)) || 2.5) * 10) / 10;
      const { fit, speedHint } = localModelFit(sizeGb, memGb);
      out.push({ id, name: id.replace(/^huihui_ai\//, ''), sizeGb, params: '', note: 'Installed', installed: true, fit, speedHint });
      seen.add(id);
    }
  }
  for (const c of LOCAL_ABLITERATED_CATALOG) {
    if (seen.has(c.id)) continue;
    const { fit, speedHint } = localModelFit(c.sizeGb, memGb);
    out.push({ ...c, installed: isInstalled(c.id), fit, speedHint });
    seen.add(c.id);
  }
  return out;
}

async function pullOllamaModel(modelName) {
  console.log('[ollama] auto-pulling model on first use:', modelName);
  const res = await fetch(ollamaBase() + '/api/pull', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: modelName, stream: false }),
    signal: AbortSignal.timeout(15 * 60 * 1000),
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error('Ollama pull failed (' + res.status + '): ' + txt.slice(0, 180));
  }
  return true;
}
function ollamaBase() {
  return String(process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/+$/, '');
}

async function listOllamaModels() {
  try {
    const res = await fetch(`${ollamaBase()}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.models || []).map((m) => m.name).filter(Boolean);
  } catch {
    return [];
  }
}

function resolveOllamaModels() {
  const def = String(process.env.OLLAMA_MODEL || 'huihui_ai/qwen2.5-abliterate:3b').trim();
  const fast = String(process.env.OLLAMA_MODEL_FAST || def).trim();
  const smart = String(process.env.OLLAMA_MODEL_SMART || def).trim();
  const defaultTier = (def === smart && fast !== smart) ? 'smart' : 'fast';
  return { default: def, fast, smart, defaultTier };
}

async function pickOllamaModel(tier, explicitModel) {
  const m = resolveOllamaModels();
  const explicit = String(explicitModel || '').trim();
  const want = explicit || (tier === 'smart' ? m.smart : tier === 'fast' ? m.fast : m.default);
  const models = await listOllamaModels();
  const has = (name) => name && (models.includes(name) || models.includes(name + ':latest') || models.includes(name.replace(/:latest$/, '')));
  if (explicit) {
    if (has(explicit)) return explicit;
    await pullOllamaModel(explicit);
    return explicit;
  }
  if (!models.length || has(want)) return want;
  if (has(m.default)) return m.default;
  if (models.length) return models[0];
  throw new Error('Ollama has no models (or is not running at ' + ollamaBase() + '). Start it and run: ollama pull huihui_ai/qwen2.5-abliterate:3b');
}

// Sliding window: keep the last ~10 turns, start on a real user message, cap long/tool messages.
function trimHistory(messages, maxMsgs = 20, maxChars = 1800, maxToolChars = 2200) {
  let msgs = (Array.isArray(messages) ? messages : []).filter((m) => m && typeof m === 'object').map((m) => {
    let c = typeof m.content === 'string' ? m.content : String(m.content ?? '');
    const lim = c.startsWith('[Tool Output]') ? maxToolChars : maxChars;
    if (c.length > lim) c = c.slice(0, lim) + '\n…[truncated]';
    return { role: m.role === 'assistant' ? 'assistant' : 'user', content: c };
  });
  if (msgs.length > maxMsgs) {
    let start = msgs.length - maxMsgs;
    let s2 = start;
    while (s2 < msgs.length - 1 && !(msgs[s2].role === 'user' && !msgs[s2].content.startsWith('[Tool Output]'))) s2++;
    if (s2 < msgs.length - 1) start = s2;
    msgs = msgs.slice(start);
  }
  return msgs;
}

// Native /api/chat so runner options match Archbot exactly (no model reload when switching).
const OLLAMA_RUN_OPTS = { num_ctx: 49152, num_thread: 4, num_predict: 220, temperature: 0.6, top_p: 0.9, repeat_penalty: 1.15, repeat_last_n: 128, stop: ['<|im_end|>', '<|endoftext|>', '<|im_start|>', '<|eot_id|>'] };
const OLLAMA_TOOL_RUN_OPTS = { ...OLLAMA_RUN_OPTS, num_predict: 512, temperature: 0.4 };

function parseArgs(a) {
  if (a && typeof a === 'object') return a;
  if (typeof a !== 'string') return {};
  try { return JSON.parse(a); } catch {}
  try { return JSON.parse(a.replace(/,\s*([}\]])/g, '$1').replace(/'/g, '"')); } catch {}
  return {};
}
// Fallback: some small models emit tool calls as JSON text instead of tool_calls.
function toolCallFromText(text) {
  const t = String(text || '');
  const m = t.match(/<tool_call>\s*([\s\S]*?)\s*<\/tool_call>/) || t.match(/^\s*(?:```(?:json)?\s*)?(\{\s*"name"\s*:\s*"[\w]+"[\s\S]*\})(?:\s*```)?\s*$/);
  if (!m) return null;
  const obj = parseArgs(m[1]);
  const name = obj.name || (obj.function && obj.function.name);
  if (!name) return null;
  return makeToolCall(name, parseArgs(obj.arguments || obj.parameters || (obj.function && obj.function.arguments) || {}));
}
function cleanModelText(text) {
  let t = String(text || '')
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<think>[\s\S]*$/g, '')
    .replace(/<\/?think>/g, '')
    .replace(/<tool_call>[\s\S]*?(<\/tool_call>|$)/g, '')
    .replace(/<\|[^|]*\|>/g, '')
    .replace(/<\/?(?:tool_response|function|parameter)[^>]*>/g, '');
  t = t.replace(/```(?:json)?\s*\{\s*"(?:name|function|tool)"\s*:[\s\S]*?```/g, '');
  t = t.replace(/\{\s*"(?:name|tool)"\s*:\s*"[\w]+"\s*,\s*"(?:arguments|parameters|args)"\s*:\s*\{[\s\S]*?\}\s*\}/g, '');
  const TOOLWORD = '(?:run_bash|web_search|web_fetch|lookup_manjaro_kb|sandbox_\\w+|rea_run|system_health|local_\\w+|memory_\\w+|notes?_\\w+|open_in_chrome|clipboard_\\w+)';
  const pseudo = new RegExp('^\\s*(?:```\\w*)?\\s*(?:functions?\\.)?' + TOOLWORD + '\\s*[({][^]*[)}]\\s*;?\\s*(?:```)?\\s*$');
  t = t.split('\n').filter((l) => !pseudo.test(l)).join('\n');
  t = t.replace(/\b(?:according to|per|from|via|using)\s+(?:the\s+)?(?:web_search|web_fetch|system_health|lookup_manjaro_kb)\b[:,]?\s*/gi, '');
  const nice = { web_search: 'a web search', web_fetch: 'the web page', system_health: 'a system check', lookup_manjaro_kb: 'the handbook', sandbox_run: 'the sandbox', sandbox_write_file: 'the sandbox' };
  t = t.replace(/\b(?:web_search|web_fetch|system_health|lookup_manjaro_kb|sandbox_run|sandbox_write_file)\b/g, (m) => nice[m]);
  return t.trim();
}
// Detect runaway repetition loops and cut them.
function cutLoops(text) {
  const sentences = String(text || '').split(/(?<=[.!?\n])\s+/);
  const seen = new Map();
  const out = [];
  for (const s of sentences) {
    const k = s.trim().toLowerCase();
    if (k.length > 12) {
      const n = (seen.get(k) || 0) + 1;
      seen.set(k, n);
      if (n > 2) break;
    }
    out.push(s);
  }
  return out.join(' ').trim();
}

async function ollamaChat(body, timeoutMs) {
  const res = await fetch(`${ollamaBase()}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const txt = await res.text();
  let j = null;
  try { j = JSON.parse(txt); } catch {}
  if (!res.ok || !j || j.error) throw new Error(`HTTP ${res.status}: ${(j && j.error) || txt.slice(0, 200)}`);
  return j;
}

// Small local models get confused (and slower) with too many tool schemas: offer a lean core set to Ollama.
const OLLAMA_TOOL_NAMES = ['run_bash', 'web_search', 'web_fetch', 'lookup_manjaro_kb', 'sandbox_run', 'sandbox_write_file', 'sandbox_read_file', 'sandbox_list', 'system_health', 'local_search_files', 'local_read_file', 'save_to_folder'];
function ollamaTools() {
  return openaiTools().filter((t) => OLLAMA_TOOL_NAMES.includes(t.function.name));
}
function looksGarbled(text) {
  const t = String(text || '').trim();
  return !t || /^<\/?[a-z_]+[\s\S]*>/i.test(t) || /^\{\s*"name"\s*:/.test(t) || /--command\b/.test(t) || /^\s*(?:the\s+)?sandbox\s+--/i.test(t) || /^\s*(?:functions?\.)?(?:run_bash|web_search|web_fetch|sandbox_\w+|system_health|local_\w+)\s*[({]/i.test(t);
}
// Parse a tool call the model wrote as plain JSON text.
function toolCallFromJsonText(text) {
  const t = String(text || '').trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  const m = t.match(/\{\s*"name"\s*:\s*"([\w]+)"[\s\S]*\}/);
  if (!m) return null;
  const obj = parseArgs(m[0]);
  if (!obj || !obj.name || !ALL_TOOL_NAMES.includes(obj.name)) return null;
  return makeToolCall(obj.name, parseArgs(obj.arguments || obj.parameters || {}));
}


// ---- Tool gating for small local models ----
// Casual conversation gets NO tool schemas and a chat-only prompt. Action requests get only the relevant subset.
const OLLAMA_CHAT_PROMPT = `You are Nessie, a friendly, sharp personal desktop AI companion on the user's Linux computer.
- Talk naturally in 1-3 short, plain spoken sentences unless asked for more detail. Be helpful and direct. No filler, never repeat yourself.`;

const INTENT = {
  build: /\b(clone|git|repo|repository|github|gitlab|apk|build|compile|gradle|code|coding|program|script|project|remake|rebuild|recreate|rewrite|modify|edit|sandbox|zip|unzip|archive|tar|pdf|docx?|spreadsheet|csv|json|html|python|node|npm|make|create|write|save|generate|convert|reverse|rea|attached|upload)\b/i,
  web: /\b(web|online|internet|google|search|look up|lookup|latest|news|current|today'?s|weather|price|scores?|release|browse|website|url|https?:\/\/|www\.|who won|stocks?)\b/i,
  files: /\b(downloads|documents|pictures|videos|music folder|desktop folder|home folder|my files?|find (?:the |my |a )?file|read (?:the |my |a )?file|list (?:the |my )?files|show (?:me )?(?:the |my )?files|open (?:the |my )?file|folder|directory)\b/i,
  convert: /\b(convert|transcode|export|turn\s+\S+\s+into|change\s+\S+\s+to|ffmpeg|pandoc|imagemagick|magick|libreoffice|pdftotext|pdftoppm|mp3|mp4|mkv|wav|flac|webp|png|jpg|jpeg|pdf|docx?|epub|markdown)\b/i,
  sys: /\b(disk|storage|free space|cpu|ram|memory usage|battery|temperature|temps?|uptime|process(?:es)?|system (?:health|status)|load average)\b/i,
  mem: /\b(remember|recall|forget|memory|memorize|reminders?|clipboard)\b|\bnotes?\b(?!\s+app)/i,
  bash: /\b(run|execute|command|terminal|bash|shell|install|uninstall|update|upgrade|pacman|pamac|systemctl|journalctl|sudo|restart|kill|service)\b/i,
  chrome: /\b(open|launch|go to|pull up)\b[^]*\b(chrome|browser|youtube|gmail|website|site|http|www\.)\b/i,
  kb: /\b(manjaro|pacman|pamac|aur|kernel|mhwd|pipewire|btrfs|grub|systemd)\b/i,
};
function lastRealUserText(messages) {
  const msgs = Array.isArray(messages) ? messages : [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    const m = msgs[i];
    if (m && m.role === 'user' && !String(m.content || '').startsWith('[Tool Output]')) return String(m.content || '');
  }
  return '';
}
function ollamaToolNamesFor(text, { attachments = false } = {}) {
  const t = String(text || '');
  const names = new Set();
  const add = (...xs) => xs.forEach((x) => names.add(x));
  const build = INTENT.build.test(t) || attachments;
  if (build) add('sandbox_run', 'sandbox_write_file', 'sandbox_read_file', 'sandbox_list', 'rea_run', 'run_bash', 'local_read_file', 'save_to_folder');
  if (INTENT.web.test(t)) add('web_search', 'web_fetch');
  if (INTENT.files.test(t)) add('local_search_files', 'local_read_file', 'local_list_dir', 'sandbox_list', 'sandbox_read_file', 'save_to_folder');
  if (INTENT.convert.test(t)) add('convert_file', 'local_search_files', 'local_read_file', 'save_to_folder', 'run_bash');
  if (INTENT.sys.test(t)) add('system_health', 'run_bash');
  if (INTENT.mem.test(t)) add('memory_remember', 'memory_recall', 'memory_forget', 'note_add', 'notes_list', 'clipboard_read', 'clipboard_write');
  if (INTENT.bash.test(t)) add('run_bash', 'system_health');
  if (INTENT.chrome.test(t)) add('open_in_chrome');
  if (INTENT.kb.test(t) && /\b(how|fix|install|configure|setup|set up|help|what|why|error|issue)\b/i.test(t)) add('lookup_manjaro_kb');
  if (build && /\b(clone|github|find|download)\b/i.test(t)) add('web_search');
  return [...names];
}
const MEMORY_TOOL_SPECS = [
  { name: 'memory_forget', description: 'Remove a saved fact from permanent memory.', properties: { query: { type: 'string', description: 'Words identifying the fact to forget.' } }, required: ['query'] },
  { name: 'clipboard_read', description: 'Read the clipboard.', properties: {}, required: [] },
  { name: 'clipboard_write', description: 'Copy text to the clipboard.', properties: { text: { type: 'string', description: 'Text to copy.' } }, required: ['text'] },
];
function ollamaToolsSubset(names) {
  if (!names.length) return [];
  const extra = MEMORY_TOOL_SPECS.filter((t) => names.includes(t.name)).map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: { type: 'object', properties: t.properties, required: t.required } } }));
  return [...openaiTools().filter((t) => names.includes(t.function.name)), ...extra];
}
function buildChatPrompt() {
  let mem = '';
  try { mem = extras.memoryPromptBlock(600); } catch {}
  return OLLAMA_CHAT_PROMPT + mem;
}

async function askOllama({ messages, screenshotBase64, attachments, think, localModelTier, ollamaLocalModel, extraSystem, forceTools }) {
  const model = await pickOllamaModel(localModelTier, ollamaLocalModel);
  const history = trimHistory(messages);

  const intentText = lastRealUserText(messages) + ((attachments || []).length ? ' attached' : '');
  const toolNames = ollamaToolNamesFor(intentText, { attachments: Boolean((attachments || []).length || screenshotBase64) });
  const effectiveToolNames = (forceTools && !toolNames.length) ? OLLAMA_TOOL_NAMES.slice() : toolNames;
  const useTools = effectiveToolNames.length > 0;
  const formatted = [{ role: 'system', content: useTools ? buildSystemPrompt(extraSystem) + '\n- Available tools for this request: ' + effectiveToolNames.join(', ') + '. Use them to actually do what he asked (git clone, edit, build APKs or any files in the sandbox); do not just say you will.' + (/\bapk\b/i.test(intentText) ? ' APK builds: there is no "apk build" command. An APK is built from an Android project with Gradle (./gradlew assembleDebug) using the Android SDK, or from source with the usual Android toolchain; first create or clone the project in the sandbox with sandbox_run / sandbox_write_file, then build it. If the toolchain is missing, say so plainly.' : '') + (/\b(clone|github|git)\b/i.test(intentText) ? ' To clone, call sandbox_run with a command like: git clone <url> (cwd inside the sandbox, never /).' : '') : buildChatPrompt() }];
  history.forEach((m, idx) => {
    const isToolOut = m.role === 'user' && m.content.startsWith('[Tool Output]');
    if (isToolOut && formatted[formatted.length - 1]?.role === 'user') {
      formatted.push({ role: 'assistant', content: 'Tool executed. Reviewing the result.' });
    }
    const textContent = isToolOut
      ? m.content + '\n\n(Use the tool output above to answer the user directly and concisely. Only call another tool if more information is strictly required.)'
      : m.content;
    const entry = { role: m.role, content: textContent };
    if (idx === history.length - 1 && m.role === 'user') {
      const imgs = [];
      if (screenshotBase64) imgs.push(screenshotBase64);
      for (const a of attachedImages(attachments)) imgs.push(a.imageBase64);
      if (imgs.length) entry.images = imgs;
    }
    formatted.push(entry);
  });

  const isQwen3 = /qwen-?3/i.test(model);
  const base = { model, messages: formatted, stream: false, keep_alive: '30m', options: { ...(useTools ? OLLAMA_TOOL_RUN_OPTS : OLLAMA_RUN_OPTS) } };
  if (isQwen3) base.think = think === true;
  const baseTimeout = Number(process.env.OLLAMA_TIMEOUT_MS || 60000);
  const isHuge = /\b(12b|14b|16b|30b|32b|70b|72b|8x7b)\b/i.test(model);
  const timeoutMs = isHuge ? Math.max(baseTimeout, 360000) : (localModelTier === 'smart' || /\b[78]b\b|8b-|dolphin/i.test(model)) ? Math.max(baseTimeout, 240000) : baseTimeout;
  const tools = ollamaToolsSubset(effectiveToolNames);

  let j = null;
  let lastErr = null;
  const attempts = useTools
    ? [{ ...base, tools }, { ...base, tools }, { ...base }]
    : [{ ...base }, { ...base }];
  for (let i = 0; i < attempts.length; i++) {
    try {
      j = await ollamaChat(attempts[i], timeoutMs);
      break;
    } catch (err) {
      lastErr = err;
      console.warn(`[ollama] attempt ${i + 1} failed: ${String(err.message || err).slice(0, 200)}`);
      if (/not found|no models/i.test(String(err.message))) break;
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  if (!j) {
    const msg = String(lastErr && (lastErr.message || lastErr));
    const friendly = /timeout|aborted/i.test(msg) ? 'Ollama took too long to answer. Try a shorter question.'
      : /fetch failed|ECONNREFUSED/i.test(msg) ? 'Ollama is not responding. Is the ollama service running?'
      : `Ollama (${model}) failed: ${msg}`;
    return { text: friendly, toolCall: null, model };
  }

  const msg = j.message || {};
  const tc = Array.isArray(msg.tool_calls) ? msg.tool_calls[0] : null;
  if (tc && tc.function && ALL_TOOL_NAMES.includes(tc.function.name)) {
    return { text: cleanModelText(msg.content), toolCall: makeToolCall(tc.function.name, parseArgs(tc.function.arguments)), model };
  }
  const fromText = toolCallFromText(msg.content) || toolCallFromJsonText(msg.content);
  if (fromText) return { text: '', toolCall: fromText, model };
  let text = cutLoops(cleanModelText(msg.content));
  // Garbled output (e.g. "<boolean>true</boolean>"): retry once as plain chat without tools.
  if (looksGarbled(text)) {
    try {
      const j2 = await ollamaChat({ ...base }, timeoutMs);
      const t2 = cutLoops(cleanModelText((j2.message || {}).content));
      if (t2 && !looksGarbled(t2)) text = t2;
      else if (looksGarbled(text)) text = '';
    } catch {}
  }
  return { text: text || '(No response)', toolCall: null, model };
}


function hasGeminiKey() { const k = process.env.GEMINI_API_KEY; return Boolean(k && !k.startsWith('your_')); }
function hasGrokKey() { const k = process.env.GROK_API_KEY || process.env.XAI_API_KEY; return Boolean(k && !k.startsWith('your_')); }

// ---- Auto (Local -> Cloud) hybrid router ----
const COMPLEX_RE = /\b(code|coding|program(ming)?|script|function|class|debug|refactor|compile|build|implement|develop|algorithm|regex|sql|python|javascript|typescript|node|npm|gradle|apk|project|architect(ure)?|design|analy[sz]e|analysis|compare|comparison|research|essay|report|summari[sz]e|summary|explain in detail|in depth|step[- ]by[- ]step|plan|strategy|review|optimi[sz]e|translate|write (a|an|me)|draft|generate|multi[- ]step|reverse|decompile)\b/i;
const WEB_RE = /\b(web|online|internet|google|search|look up|lookup|latest|news|current events|weather|price|scores?|release notes|browse|website|url|https?:\/\/|www\.|who won|stocks?)\b/i;
function routeReason({ messages, screenshotBase64, attachments }) {
  if (screenshotBase64) return 'screenshot';
  if (Array.isArray(attachments) && attachments.length) return 'attachment';
  const t = lastRealUserText(messages);
  const limit = Number(process.env.AUTO_CLOUD_CHARS || 600);
  if (t.length > limit) return 'long prompt (' + t.length + ' chars)';
  if (WEB_RE.test(t)) return 'web research';
  if (COMPLEX_RE.test(t)) return 'complex/coding task';
  if ((t.match(/\?/g) || []).length >= 3 || (t.match(/\n\s*(\d+[.)]|[-*])\s/g) || []).length >= 2) return 'multi-part request';
  if (t.includes('```')) return 'code block';
  return '';
}
function ollamaFailedResult(r) {
  if (!r) return true;
  if (r.toolCall) return false;
  const t = String(r.text || '').trim();
  return !t || t === '(No response)' || /^Ollama (took too long|is not responding|\(.*\) failed)/i.test(t);
}
function cloudOrder(pref) {
  const order = pref === 'ollama-cloud'
    ? ['ollama-cloud', 'gemini', 'grok']
    : pref === 'grok'
      ? ['grok', 'ollama-cloud', 'gemini']
      : ['gemini', 'ollama-cloud', 'grok'];
  return order.filter((p) => (p === 'ollama-cloud' ? hasOllamaCloudKey() : p === 'grok' ? hasGrokKey() : hasGeminiKey()));
}
async function callProvider(p, opts) {
  if (p === 'ollama-cloud') return askOllamaCloud(opts);
  if (p === 'grok') return askGrok(opts);
  if (p === 'ollama') return askOllama(opts);
  return askGemini(opts);
}
const LABEL = { ollama: 'Ollama (local)', 'ollama-cloud': 'Ollama Cloud', gemini: 'Gemini', grok: 'Grok' };

// ---- Agent Mode: capable brain selection, anti-hallucination guard, disk verification & bounded loop ----
const AGENT_MODE_DEFAULT = /^(1|true|on|yes)$/i.test(String(process.env.AGENT_MODE || ''));

function isSmallLocalModel(name) {
  return /(?:^|[:_-])(0\.5|1|1\.5|1\.7|2|3|4)b\b/i.test(String(name || ''));
}

async function pickAgentLocalModel(explicitModel) {
  const om = resolveOllamaModels();
  const models = await listOllamaModels();
  const has = (name) => name && (models.includes(name) || models.includes(name + ':latest') || models.includes(name.replace(/:latest$/, '')));
  const exp = String(explicitModel || '').trim();
  if (exp && !isSmallLocalModel(exp) && has(exp)) return { model: exp, smallOnly: false };
  if (om.smart && !isSmallLocalModel(om.smart) && has(om.smart)) return { model: om.smart, smallOnly: false };
  const bigInstalled = models.find((m) => !isSmallLocalModel(m) && /abliterat|dolphin|uncensor/i.test(m)) || models.find((m) => !isSmallLocalModel(m));
  if (bigInstalled) return { model: bigInstalled, smallOnly: false };
  const fallback = exp || om.smart || om.default || models[0] || '';
  return { model: fallback, smallOnly: isSmallLocalModel(fallback) };
}

function expandUserPath(p) {
  let s = String(p || '').trim().replace(/^["'`]+|["'`.,;:!?)]+$/g, '');
  if (!s) return '';
  if (s === '~') return os.homedir();
  if (s.startsWith('~/')) return path.join(os.homedir(), s.slice(2));
  return s;
}

function statPath(p) {
  const abs = expandUserPath(p);
  if (!abs || !path.isAbsolute(abs)) return { path: abs, exists: false };
  try {
    const st = fs.statSync(abs);
    return { path: abs, exists: true, size: st.size, isDir: st.isDirectory() };
  } catch {
    return { path: abs, exists: false };
  }
}

function extractCommandWriteTargets(cmd, isSandbox) {
  const targets = new Set();
  const s = String(cmd || '');
  const patterns = [
    /(?:>>?|\btee(?:\s+-a)?)\s+["']?([^\s"'|;&>]+)["']?/g,
    /\b(?:cp|mv)\s+(?:-[A-Za-z]+\s+)*\S+\s+["']?([^\s"'|;&>]+)["']?/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(s)) !== null) {
      let cand = m[1];
      if (!cand || cand.startsWith('/dev/') || cand.startsWith('&') || cand.includes('$')) continue;
      if (cand.startsWith('~/')) cand = path.join(os.homedir(), cand.slice(2));
      else if (!path.isAbsolute(cand) && isSandbox) cand = path.join(sandboxPath(), cand);
      if (path.isAbsolute(cand)) targets.add(cand);
    }
  }
  return [...targets];
}

function verifyToolResult(toolCall, raw) {
  const name = toolCall && toolCall.name;
  const verifiedPaths = [];
  const failedPaths = [];
  const notes = [];
  let ok = true;
  if (raw && raw.denied) {
    return { ok: false, verifiedPaths, failedPaths, note: '[Verification] User denied this action. Do NOT claim it ran.' };
  }
  if (raw && typeof raw.ok === 'boolean' && !raw.ok) {
    ok = false;
    const err = String(raw.error || 'Tool returned ok=false');
    failedPaths.push({ path: (raw.path || (toolCall.args && (toolCall.args.from || toolCall.args.input || toolCall.args.path)) || ''), reason: err });
    notes.push('[Verification] TOOL FAILED: ' + err + ' — do NOT claim this succeeded or that the file exists.');
    return { ok, verifiedPaths, failedPaths, note: notes.join('\n') };
  }
  if (raw && typeof raw.exitCode === 'number' && raw.exitCode !== 0) {
    ok = false;
    notes.push('[Verification] COMMAND FAILED (exit ' + raw.exitCode + '). Do NOT claim it succeeded.');
    return { ok, verifiedPaths, failedPaths, note: notes.join('\n') };
  }
  const pathsToCheck = [];
  if (name === 'save_to_folder' && raw && raw.path) pathsToCheck.push(raw.path);
  if (name === 'convert_file' && raw) {
    if (raw.output) pathsToCheck.push(raw.output);
    if (Array.isArray(raw.outputs)) pathsToCheck.push(...raw.outputs.slice(0, 10));
  }
  if (name === 'sandbox_write_file') {
    const p = (raw && raw.path) || (toolCall.args && toolCall.args.path ? path.join(sandboxPath(), String(toolCall.args.path)) : '');
    if (p) pathsToCheck.push(p);
  }
  if (name === 'sandbox_run' || name === 'run_bash') {
    const cmd = name === 'sandbox_run' ? (toolCall.args && toolCall.args.command) : (toolCall.command || (toolCall.args && toolCall.args.command));
    pathsToCheck.push(...extractCommandWriteTargets(cmd, name === 'sandbox_run'));
  }
  for (const p of [...new Set(pathsToCheck)]) {
    const st = statPath(p);
    if (st.exists) {
      verifiedPaths.push(st);
      notes.push('[Verification] CONFIRMED ON DISK: ' + st.path + (st.isDir ? ' (directory)' : ' (' + st.size + ' bytes)'));
    } else {
      ok = false;
      failedPaths.push({ path: st.path || p, reason: 'File not found on disk after tool execution' });
      notes.push('[Verification] MISSING ON DISK: ' + (st.path || p) + ' does NOT exist. Do NOT claim it was saved/created.');
    }
  }
  return { ok, verifiedPaths, failedPaths, note: notes.join('\n') };
}

function extractClaimedPaths(text) {
  const s = String(text || '');
  const re = /(?:~\/|\/(?:home|mnt|tmp)\/)[A-Za-z0-9._/+-]+/g;
  const out = new Set();
  let m;
  while ((m = re.exec(s)) !== null) {
    const p = expandUserPath(m[0]);
    if (p && p.length > 5 && !p.endsWith('/')) out.add(p);
  }
  return [...out];
}

const CLAIM_ACTION_RE = /\b(i(?:'ve| have)\s+(?:created|saved|written|built|rebuilt|compiled|converted|bypassed|installed|removed|deleted|updated|modified|moved|copied|generated|fixed|placed|put|exported|finished|completed)|successfully\s+(?:created|saved|written|built|converted|installed|updated|generated|copied|moved|exported)|(?:file|script|app|document|output|executable)\s+(?:has been|is now|was)\s+(?:saved|created|written|placed|copied|built|generated|converted)|saved\s+(?:it\s+)?to\s+(?:your\s+)?(?:desktop|downloads|documents|\/|~))\b/i;
const HONEST_FAILURE_RE = /\b(fail(?:ed|ure)?|error|not found|doesn'?t exist|does not exist|missing|could not|couldn'?t|unable|denied|cannot|can'?t|no such file|never created|wasn'?t created)\b/i;
const ACTION_REQUEST_RE = /\b(create|write|save|put|place|copy|move|convert|build|compile|install|remove|delete|run|execute|list|find|search|read|check|generate|export|make)\b/i;

function claimsActionOrCompletion(text) { return CLAIM_ACTION_RE.test(String(text || '')); }
function needsActionTool(userText) {
  return ACTION_REQUEST_RE.test(String(userText || '')) && (INTENT.build.test(userText) || INTENT.files.test(userText) || INTENT.convert.test(userText) || INTENT.bash.test(userText) || INTENT.sys.test(userText) || INTENT.web.test(userText));
}

async function runAgentLoop({ provider, messages, screenshotBase64, attachments, settings, executeTool, onStep, maxSteps = 10 }) {
  const st = { ...(settings || {}), agentMode: true };
  const limit = Math.max(1, Math.min(16, Number(maxSteps || process.env.AGENT_MAX_STEPS || 10) || 10));
  const workMessages = Array.isArray(messages) ? messages.map((m) => ({ ...m })) : [];
  const lastUserMessage = lastRealUserText(workMessages);
  const toolRuns = [];
  const verifiedFiles = new Map();
  const failedDeliverables = [];
  const mcpUiResources = [];
  let corrections = 0;
  let step = 0;
  let lastRes = null;
  let answeredBy = '';
  let answeredByLabel = '';
  let route = '';
  let agentBrainNote = '';
  const emit = (info) => { try { if (typeof onStep === 'function') onStep(info); } catch {} };

  while (step < limit) {
    const res = await askAI({
      provider,
      messages: workMessages,
      screenshotBase64: step === 0 ? screenshotBase64 : null,
      attachments: step === 0 ? attachments : [],
      settings: st,
      _agentPrompt: true,
    });
    lastRes = res;
    if (res.answeredBy) answeredBy = res.answeredBy;
    if (res.answeredByLabel) answeredByLabel = res.answeredByLabel;
    if (res.route) route = res.route;
    if (res.agentBrainNote && !agentBrainNote) agentBrainNote = res.agentBrainNote;

    if (res.error) {
      return { ...res, agentMode: true, agentSteps: toolRuns.length, verifiedPaths: [...verifiedFiles.keys()], failedDeliverables, mcpUiResources, agentBrainNote };
    }

    if (res.toolCall) {
      step++;
      emit({ step, maxSteps: limit, phase: 'act', toolName: res.toolCall.name, label: res.toolCall.command });
      const out = await executeTool(res.toolCall, lastUserMessage);
      if (out && Array.isArray(out.mcpUiResources) && out.mcpUiResources.length) mcpUiResources.push(...out.mcpUiResources);
      const ver = verifyToolResult(res.toolCall, out && out.denied ? { denied: true } : (out && out.raw));
      for (const v of ver.verifiedPaths) verifiedFiles.set(v.path, { ...v, tool: res.toolCall.name });
      for (const f of ver.failedPaths) failedDeliverables.push({ ...f, tool: res.toolCall.name });
      const failReason = ver.failedPaths.length ? ver.failedPaths.map((f) => f.reason).join('; ') : (out && out.denied ? 'User denied confirmation' : (out && out.raw && out.raw.error) || '');
      toolRuns.push({ step, name: res.toolCall.name, label: (out && out.label) || res.toolCall.command, ok: ver.ok && !(out && out.denied), denied: Boolean(out && out.denied), failReason, verifiedPaths: ver.verifiedPaths.map((v) => v.path) });
      emit({ step, maxSteps: limit, phase: 'observe', toolName: res.toolCall.name, label: (out && out.label) || res.toolCall.command, ok: ver.ok && !(out && out.denied), denied: Boolean(out && out.denied), verifiedPaths: ver.verifiedPaths.map((v) => v.path), note: ver.note });
      const toolText = String((out && out.text) || '') + (ver.note ? '\n' + ver.note : '');
      workMessages.push({ role: 'assistant', content: res.text || ('Executed tool: ' + res.toolCall.name) });
      workMessages.push({ role: 'user', content: '[Tool Output]\n' + toolText });
      continue;
    }

    const text = String(res.text || '').trim();
    const claimedPaths = extractClaimedPaths(text);
    const saysDone = claimsActionOrCompletion(text);
    const admitsFailure = HONEST_FAILURE_RE.test(text);

    if (toolRuns.length === 0 && (saysDone || (needsActionTool(lastUserMessage) && claimedPaths.length > 0 && !admitsFailure))) {
      if (corrections < 2 && step < limit - 1) {
        corrections++; step++;
        emit({ step, maxSteps: limit, phase: 'guard', label: 'Anti-hallucination guard: requiring real tool call' });
        workMessages.push({ role: 'assistant', content: text });
        workMessages.push({ role: 'user', content: '[Agent Guard] You did not actually run a tool. Call the tool now; do not describe it as done or claim a file exists without real tool output.' });
        continue;
      }
    }

    const lastRun = toolRuns[toolRuns.length - 1];
    if (lastRun && !lastRun.ok && saysDone && !admitsFailure) {
      if (corrections < 2 && step < limit - 1) {
        corrections++; step++;
        emit({ step, maxSteps: limit, phase: 'guard', label: 'Anti-hallucination guard: last tool failed' });
        workMessages.push({ role: 'assistant', content: text });
        workMessages.push({ role: 'user', content: '[Agent Guard] The previous tool FAILED (' + (lastRun.failReason || 'error') + '). Do NOT claim success. Either fix it with a tool call or report the exact failure honestly.' });
        continue;
      }
    }

    const missingClaimed = [];
    if (!admitsFailure || saysDone) {
      for (const p of claimedPaths) {
        const stDisk = statPath(p);
        if (!stDisk.exists) missingClaimed.push(p);
        else if (!verifiedFiles.has(stDisk.path)) verifiedFiles.set(stDisk.path, { ...stDisk, tool: 'stat' });
      }
    }
    if (missingClaimed.length > 0) {
      if (corrections < 2 && step < limit - 1) {
        corrections++; step++;
        emit({ step, maxSteps: limit, phase: 'guard', label: 'Verification failed: missing ' + missingClaimed.join(', ') });
        workMessages.push({ role: 'assistant', content: text });
        workMessages.push({ role: 'user', content: '[Agent Guard] Disk verification FAILED: the following path(s) do NOT exist: ' + missingClaimed.join(', ') + '. Actually create/save them with a tool now, or report the failure honestly.' });
        continue;
      }
      failedDeliverables.push(...missingClaimed.map((p) => ({ path: p, tool: 'verify', reason: 'Claimed path not found on disk' })));
    }

    let finalText = text || '(No response)';
    if (missingClaimed.length > 0) finalText += '\n\n⚠ Verification failed: the claimed file(s) do NOT exist on disk: ' + missingClaimed.join(', ');
    if (lastRun && !lastRun.ok && saysDone && !admitsFailure) finalText += '\n\n⚠ Note: the last tool call (' + lastRun.name + ') actually failed: ' + (lastRun.failReason || 'unknown error');
    if (verifiedFiles.size > 0) {
      const vList = [...verifiedFiles.values()].filter((v) => !v.isDir);
      if (vList.length && !vList.some((v) => finalText.includes(v.path))) {
        finalText += '\n\nVerified on disk: ' + vList.map((v) => v.path + ' (' + v.size + ' bytes)').join(', ');
      }
    }
    if (agentBrainNote) finalText += '\n\n' + agentBrainNote;
    return { text: finalText, toolCall: null, answeredBy, answeredByLabel, route, agentMode: true, agentSteps: toolRuns.length, verifiedPaths: [...verifiedFiles.keys()], failedDeliverables, mcpUiResources, agentBrainNote };
  }

  emit({ step, maxSteps: limit, phase: 'guard', label: 'Max steps reached (' + limit + '), summarizing verified state' });
  workMessages.push({ role: 'user', content: '[Agent Guard] Step limit (' + limit + ') reached. Give a concise, honest summary of what actually succeeded and was verified on disk, and what could not be finished. Do not call another tool.' });
  const sum = await askAI({ provider, messages: workMessages, settings: st, _agentPrompt: true });
  let sumText = String((sum && sum.text) || (lastRes && lastRes.text) || 'Agent Mode reached the step limit.').trim();
  if (verifiedFiles.size > 0) {
    const vList = [...verifiedFiles.values()];
    if (!vList.some((v) => sumText.includes(v.path))) sumText += '\n\nVerified on disk: ' + vList.map((v) => v.path + (v.isDir ? ' (dir)' : ' (' + v.size + ' bytes)')).join(', ');
  }
  if (agentBrainNote) sumText += '\n\n' + agentBrainNote;
  return { text: sumText, toolCall: null, answeredBy: (sum && sum.answeredBy) || answeredBy, answeredByLabel: (sum && sum.answeredByLabel) || answeredByLabel, route: (sum && sum.route) || route, agentMode: true, agentSteps: toolRuns.length, verifiedPaths: [...verifiedFiles.keys()], failedDeliverables, mcpUiResources, agentBrainNote };
}

async function askAI({ provider, messages, screenshotBase64, attachments, settings, _agentPrompt }) {
  const st = settings || {};
  const tier = (st.localModelTier === 'fast' || st.localModelTier === 'smart') ? st.localModelTier : resolveOllamaModels().defaultTier;
  const cloudModel = String(st.ollamaCloudModel || process.env.OLLAMA_CLOUD_MODEL || DEFAULT_OLLAMA_CLOUD_MODEL).trim() || DEFAULT_OLLAMA_CLOUD_MODEL;
  const localModel = String(st.ollamaLocalModel || '').trim();
  const agentMode = st.agentMode === true;
  const extraSystem = (_agentPrompt || agentMode) ? AGENT_MODE_PROMPT : '';
  const opts = { messages, screenshotBase64, attachments, think: st.ollamaThink === true, localModelTier: tier, ollamaLocalModel: localModel, ollamaCloudModel: cloudModel, extraSystem, forceTools: Boolean(_agentPrompt) };
  const ollamaLabel = (r, overrideTier) => {
    const effTier = overrideTier || tier;
    const tag = localModel ? 'Local' : (effTier === 'smart' ? 'Smart' : 'Fast');
    const m = r && r.model ? r.model.replace(/^huihui_ai\//, '') : '';
    return m ? 'Ollama ' + tag + ' (' + m + ')' : 'Ollama ' + tag;
  };
  const cloudLabel = (p, r) => p === 'ollama-cloud' ? `Ollama Cloud (${(r && r.model) || cloudModel})` : (LABEL[p] || p);
  const pref = (st.cloudPreference === 'grok' || st.cloudPreference === 'ollama-cloud') ? st.cloudPreference : 'gemini';
  const CLOUD_PREFS_AGENT = ['ollama-cloud', 'gemini', 'grok'];
  provider = String(provider || 'auto').toLowerCase();
  if (agentMode) {
    if (provider === 'ollama') {
      const picked = await pickAgentLocalModel(localModel);
      const agentOpts = { ...opts, localModelTier: 'smart', ollamaLocalModel: picked.model || localModel };
      const agentBrainNote = picked.smallOnly ? ('⚠ Agent Mode note: only a small local model (' + (picked.model || '4B local') + ') is available, so this ran locally on it (less reliable for multi-step work).') : '';
      try {
        console.log('[agent] -> ollama (local only: ' + (picked.model || localModel || 'smart') + ')');
        const local = await askOllama(agentOpts);
        return { ...local, answeredBy: 'ollama', answeredByLabel: ollamaLabel(local, 'smart') + ' · Agent', route: 'agent->ollama', agentMode: true, agentBrainNote };
      } catch (e) {
        const msg = String(e && e.message || e).slice(0, 200);
        return { text: 'Agent Mode (local) failed: ' + msg, toolCall: null, answeredBy: 'ollama', answeredByLabel: 'Ollama (local) · Agent', error: true, agentMode: true, agentBrainNote };
      }
    }
    const clouds = cloudOrder(pref);
    const orderedClouds = CLOUD_PREFS_AGENT.includes(provider) && clouds.includes(provider) ? [provider, ...clouds.filter((c) => c !== provider)] : clouds;
    for (const c of orderedClouds) {
      try {
        const r = await callProvider(c, opts);
        if (r && !r.notConfigured) {
          console.log('[agent] -> ' + c);
          return { ...r, answeredBy: c, answeredByLabel: cloudLabel(c, r) + ' · Agent', route: 'agent->' + c, agentMode: true };
        }
      } catch (e) {
        console.warn('[agent] cloud ' + c + ' failed: ' + String(e && e.message || e).slice(0, 200));
      }
    }
    const picked = await pickAgentLocalModel(localModel);
    const agentOpts = { ...opts, localModelTier: 'smart', ollamaLocalModel: picked.model || localModel };
    const agentBrainNote = picked.smallOnly ? ('⚠ Agent Mode note: no Cloud API key or 8B+ local model is available, so this ran on ' + (picked.model || '4B local') + ' (less reliable for multi-step work).') : '';
    try {
      const local = await askOllama(agentOpts);
      return { ...local, answeredBy: 'ollama', answeredByLabel: ollamaLabel(local, 'smart') + ' · Agent', route: 'agent->ollama', agentMode: true, agentBrainNote };
    } catch (e) {
      const msg = String(e && e.message || e).slice(0, 200);
      return { text: 'Agent Mode failed (no cloud and local Ollama errored): ' + msg, toolCall: null, answeredBy: 'ollama', answeredByLabel: 'Ollama (local) · Agent', error: true, agentMode: true, agentBrainNote };
    }
  }

  if (provider !== 'auto') {
    try {
      const r = await callProvider(provider, opts);
      const lbl = provider === 'ollama' ? ollamaLabel(r) : cloudLabel(provider, r);
      return { ...r, answeredBy: provider, answeredByLabel: lbl, route: provider };
    } catch (e) {
      const msg = String(e && e.message || e).slice(0, 200);
      return { text: (LABEL[provider] || provider) + ' failed: ' + msg, toolCall: null, answeredBy: provider, answeredByLabel: LABEL[provider] || provider, error: true };
    }
  }

  const clouds = cloudOrder(pref);
  const escalate = st.autoEscalate !== false;
  const reason = escalate ? routeReason(opts) : '';
  const tryClouds = async (why) => {
    for (const c of clouds) {
      try {
        const r = await callProvider(c, opts);
        if (r && !r.notConfigured) {
          console.log('[auto] -> ' + c + ' (' + why + ')');
          return { ...r, answeredBy: c, answeredByLabel: cloudLabel(c, r) + ' · Auto: ' + why, route: 'auto->' + c };
        }
      } catch (e) {
        console.warn('[auto] ' + c + ' failed: ' + String(e && e.message || e).slice(0, 200));
      }
    }
    return null;
  };

  if (reason && clouds.length) {
    const r = await tryClouds(reason);
    if (r) return r;
    console.warn('[auto] cloud failed, falling back to local Ollama');
  }

  let local = null;
  try { local = await askOllama(opts); } catch (e) { local = { text: 'Ollama failed: ' + String(e && e.message || e).slice(0, 200), toolCall: null }; }
  if (!ollamaFailedResult(local)) {
    console.log('[auto] -> ollama (' + (reason ? 'cloud unavailable' : 'small/medium turn') + ')');
    return { ...local, answeredBy: 'ollama', answeredByLabel: ollamaLabel(local) + ' · Auto' + (reason ? ': cloud unavailable' : ''), route: 'auto->ollama' };
  }
  if (!reason && clouds.length) {
    const r = await tryClouds('local failed');
    if (r) return r;
  }
  return { ...local, answeredBy: 'ollama', answeredByLabel: 'Ollama (local) · Auto', route: 'auto->ollama' };
}

module.exports = { askAI, runAgentLoop, verifyToolResult, claimsActionOrCompletion, extractClaimedPaths, AGENT_MODE_DEFAULT, listOllamaModels, listOllamaCloudModels, listLocalAbliteratedCatalog, LOCAL_ABLITERATED_CATALOG, resolveOllamaModels, SYSTEM_PROMPT, routeReason, hasGeminiKey, hasGrokKey, hasOllamaCloudKey, DEFAULT_OLLAMA_CLOUD_MODEL, FALLBACK_OLLAMA_CLOUD_MODELS };
