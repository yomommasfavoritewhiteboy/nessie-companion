#!/usr/bin/env bash
# Generic installer for Nessie Companion (Desktop + Phone Bridge) on Linux.
set -euo pipefail

SRC_DIR="$(cd "$(dirname "$0")" && pwd)"
INSTALL_DIR="${NESSIE_INSTALL_DIR:-$HOME/apps/nessie-companion}"
DATA_DIR="${NESSIE_DATA_DIR:-$HOME/.local/share/nessie-companion}"
SYSTEMD_DIR="$HOME/.config/systemd/user"
BIN_DIR="$HOME/.local/bin"
APPS_DIR="$HOME/.local/share/applications"

echo "==> Installing Nessie Companion to $INSTALL_DIR"

NODE_BIN="$(command -v node || true)"
NPM_BIN="$(command -v npm || true)"
if [[ -z "$NODE_BIN" || -z "$NPM_BIN" ]]; then
  echo "ERROR: node and npm are required (Node.js 18+)." >&2
  exit 1
fi

mkdir -p "$INSTALL_DIR" "$DATA_DIR" "$SYSTEMD_DIR" "$BIN_DIR" "$APPS_DIR"

# Copy application files (preserving any existing .env or sandbox data)
cp -r "$SRC_DIR/src" "$SRC_DIR/bridge" "$SRC_DIR/scripts" "$SRC_DIR/avatars" "$SRC_DIR/systemd" "$INSTALL_DIR/"
cp "$SRC_DIR/package.json" "$SRC_DIR/.env.example" "$SRC_DIR/config.example.json" "$SRC_DIR/launch.sh" "$INSTALL_DIR/"
chmod +x "$INSTALL_DIR/launch.sh" "$INSTALL_DIR/scripts/launch-service.sh" "$INSTALL_DIR/bridge/nessie-phone-bridge.js"

if [[ ! -f "$INSTALL_DIR/.env" ]]; then
  cp "$INSTALL_DIR/.env.example" "$INSTALL_DIR/.env"
  chmod 600 "$INSTALL_DIR/.env"
  echo "==> Created $INSTALL_DIR/.env from .env.example"
fi

echo "==> Installing Node dependencies..."
(cd "$INSTALL_DIR" && "$NPM_BIN" install --no-audit --no-fund)

# Generate a random bridge token if not present
TOKEN_FILE="$DATA_DIR/phone-bridge.token"
if [[ ! -s "$TOKEN_FILE" ]]; then
  "$NODE_BIN" -e "console.log(require('crypto').randomBytes(16).toString('hex'))" > "$TOKEN_FILE"
  chmod 600 "$TOKEN_FILE"
  echo "==> Generated new phone bridge auth token at $TOKEN_FILE"
fi
BRIDGE_TOKEN="$(tr -d '\r\n' < "$TOKEN_FILE")"

# Install nessie-toggle helper
cp "$SRC_DIR/nessie-toggle" "$BIN_DIR/nessie-toggle"
chmod +x "$BIN_DIR/nessie-toggle"

# Render systemd user units
sed -e "s|__INSTALL_DIR__|$INSTALL_DIR|g" -e "s|__NODE_BIN__|$NODE_BIN|g"   "$SRC_DIR/systemd/nessie-companion.service.template" > "$SYSTEMD_DIR/nessie-companion.service"
sed -e "s|__INSTALL_DIR__|$INSTALL_DIR|g" -e "s|__NODE_BIN__|$NODE_BIN|g"   "$SRC_DIR/systemd/nessie-phone-bridge.service.template" > "$SYSTEMD_DIR/nessie-phone-bridge.service"

# Render desktop entry
sed -e "s|__INSTALL_DIR__|$INSTALL_DIR|g"   "$SRC_DIR/nessie-companion.desktop.template" > "$APPS_DIR/nessie-companion.desktop"

if command -v systemctl >/dev/null 2>&1; then
  systemctl --user daemon-reload || true
  systemctl --user enable --now nessie-phone-bridge.service || true
  systemctl --user enable nessie-companion.service || true
fi

LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
TS_IP="$(tailscale ip -4 2>/dev/null | head -n 1 || true)"

echo ""
echo "============================================================"
echo " Nessie Companion installed!"
echo "============================================================"
echo " Desktop toggle : $BIN_DIR/nessie-toggle"
echo " Config file    : $INSTALL_DIR/.env"
echo " Bridge port    : 8787"
[[ -n "$LAN_IP" ]] && echo " LAN IP         : $LAN_IP"
[[ -n "$TS_IP"  ]] && echo " Tailscale IP   : $TS_IP"
echo " Bridge token   : $BRIDGE_TOKEN"
echo ""
echo " Link your phone: open the Nessie Android app -> Settings / Add PC"
echo " and enter your LAN or Tailscale IP, port 8787, and the token above."
echo "============================================================"
