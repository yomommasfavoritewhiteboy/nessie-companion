# Nessie Companion

**Nessie** is your own private, self-hosted personal AI companion — like having your own personal Cortana on your computer that links your Linux desktop and your Android phone under one unified AI.

Run local models with [Ollama](https://ollama.com) (with optional cloud escalation to Gemini, Grok, or Ollama Cloud), interact with a 3D VRM avatar and voice/TTS on your desktop, and link your Android phone directly to your computer over your home Wi-Fi or [Tailscale](https://tailscale.com) so both devices share one AI, one conversation thread, and your computer's tools.

---

## Features

- **Unified Desktop + Phone AI:** Chat from your Linux desktop or your Android phone using the same local/cloud models and shared conversation history.
- **Local-First & Private:** Powered by local Ollama models by default; optional cloud API keys stay strictly on your own computer.
- **3D VRM Holographic Avatar:** Interactive VRM avatar rendered offline on both the Electron desktop overlay and the Android app.
- **Voice & TTS:** Speech-to-text input and read-aloud TTS support (Piper TTS, eSpeak-NG, or cloud TTS on desktop; native Android Speech & TTS on phone).
- **Desktop Companion Tools:** Approval-gated shell commands, local file search/read, file conversion, persistent memory & notes, sandboxed workspace, and interactive MCP-UI cards.
- **Multi-Computer Android App:** Link one or more Linux computers by custom name, LAN IP, optional Tailscale fallback host, port (`8787`), and optional auth token — saved persistently on-device with zero hardcoded addresses.
- **Streaming File Uploads:** Send photos, PDFs, or large files from your phone straight into your computer's sandbox for Nessie to inspect.

---

## Repository Layout

```
nessie-companion/
├── desktop/                     # Linux Electron desktop companion + HTTP phone bridge
│   ├── src/                     # Desktop app source (Electron + Three.js VRM + AI providers)
│   ├── bridge/                  # nessie-phone-bridge.js (HTTP API on 0.0.0.0:8787)
│   ├── avatars/                 # Default 3D VRM avatar
│   ├── scripts/                 # Session launcher & helper scripts
│   ├── systemd/                 # User service templates (desktop + phone bridge)
│   ├── nessie-toggle  # One-command desktop toggle script
│   ├── .env.example             # Environment configuration template
│   ├── config.example.json      # Example settings template
│   └── install.sh               # Generic Linux installer
└── android/                     # Generic Android companion app source (com.nessiecompanion.app)
```

---

## 1. Desktop Setup (Linux)

### Prerequisites
- **Node.js 18+** and **npm**
- **[Ollama](https://ollama.com)** running locally (`http://127.0.0.1:11434`) with at least one model pulled (e.g. `ollama pull llama3.2` or `ollama pull qwen2.5:7b`)
- *(Optional)* **Piper TTS** or **espeak-ng** for desktop voice output
- *(Optional)* **Tailscale** if you want your phone to reach your computer away from home

### Install
```bash
git clone https://github.com/yomommasfavoritewhiteboy/nessie-companion.git
cd nessie-companion/desktop
./install.sh
```

`install.sh` will:
1. Install Nessie Companion to `~/apps/nessie-companion` (override with `VIVI_INSTALL_DIR` / `NESSIE_INSTALL_DIR`).
2. Install Node dependencies and create `~/apps/nessie-companion/.env` from `.env.example`.
3. Generate a random phone-bridge auth token at `~/.local/share/nessie-companion/phone-bridge.token`.
4. Install `~/.local/bin/nessie-toggle` and a desktop launcher entry.
5. Install and enable the user systemd services:
   - `nessie-phone-bridge.service` (starts immediately on `0.0.0.0:8787`)
   - `nessie-companion.service` (starts on graphical login)
6. Print your **LAN IP**, **Tailscale IP** (if available), **port (`8787`)**, and **Bridge Token**.

### Start / Toggle Desktop Overlay
```bash
~/.local/bin/nessie-toggle        # Toggle on/off
~/.local/bin/nessie-toggle status # Check status
```

### Configure Providers & TTS
Edit `~/apps/nessie-companion/.env` to set `OLLAMA_MODEL`, `TTS_ENGINE` (`piper`, `espeak`, `gemini`, or `browser`), or optional cloud API keys (`GEMINI_API_KEY`, `GROK_API_KEY`, `OLLAMA_CLOUD_API_KEY`), then restart the services:
```bash
systemctl --user restart nessie-phone-bridge.service nessie-companion.service
```

---

## 2. Android Phone Setup

### Option A: Install Prebuilt APK (Recommended)
1. Download **`Nessie-Companion-v1.0.0.apk`** from the [Releases](https://github.com/yomommasfavoritewhiteboy/nessie-companion/releases) page.
2. Open the APK on your Android device (Android 8.0 / API 26+) and allow installing from unknown sources if prompted.

### Option B: Build from Source
Requires JDK 17, Android SDK (API 35), and Gradle 8+:
```bash
cd android
gradle assembleRelease
```
The APK is output to `android/app/build/outputs/apk/release/app-release.apk`.

---

## 3. Link Your Phone to Your Computer

1. Make sure `nessie-phone-bridge.service` is running on your Linux PC (and port `8787/tcp` is allowed through your local firewall if you use `ufw` or `firewalld`).
2. Open **Nessie** on your Android phone.
3. On first launch, the **Link Your Computer** dialog opens automatically (or tap **`+ Add PC`** in the top bar at any time):
   - **Computer Name:** Any label you like (e.g. `My Linux PC`)
   - **LAN or Tailscale Host / IP:** Your computer's LAN IP (e.g. `192.168.1.50`) or Tailscale IP / MagicDNS name
   - **Optional Tailscale / Fallback Host:** Add your Tailscale address here so Nessie seamlessly falls back when you leave home Wi-Fi
   - **Bridge Port:** `8787` (default)
   - **Auth Token:** Paste the token printed by `install.sh` (from `~/.local/share/nessie-companion/phone-bridge.token`)
4. Tap **Save** — the status pill turns green (**`● Connected`**) and your phone and computer now share one AI!

Long-press any computer pill in the top bar to edit or remove it, or tap **`+ Add PC`** to link additional computers.

---

## License

MIT — see [LICENSE](LICENSE).
