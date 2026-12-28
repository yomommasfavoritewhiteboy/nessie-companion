#!/usr/bin/env bash
# Import the active graphical session environment, then start Nessie Companion.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

if [[ -z "${DISPLAY:-}" || -z "${WAYLAND_DISPLAY:-}" || -z "${DBUS_SESSION_BUS_ADDRESS:-}" ]]; then
  for proc in Hyprland gnome-shell plasmashell sway kwin_wayland xfwm4; do
    for p in $(pgrep -u "$(id -u)" -x "$proc" 2>/dev/null || true); do
      if [[ -r "/proc/$p/environ" ]]; then
        while IFS= read -r -d '' kv; do
          case "$kv" in
            DISPLAY=*|WAYLAND_DISPLAY=*|DBUS_SESSION_BUS_ADDRESS=*|XDG_RUNTIME_DIR=*|XDG_CURRENT_DESKTOP=*|XAUTHORITY=*|GDK_BACKEND=*)
              export "$kv"
              ;;
          esac
        done < "/proc/$p/environ"
        break 2
      fi
    done
  done
fi

export DISPLAY="${DISPLAY:-:0}"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"
exec "$APP_DIR/launch.sh"
