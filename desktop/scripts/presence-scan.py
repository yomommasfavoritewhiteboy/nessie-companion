#!/usr/bin/env python3
"""Quick match-only face check (no blink/liveness) using /opt/faceunlock ArcFace.

Prints one JSON object to stdout:
  result: match | absent | mismatch | uncertain | busy | error
  sim, det, reason, saved[]

Exit 0 on handled results, 2 on error.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime
from zoneinfo import ZoneInfo

ET = ZoneInfo("America/New_York")
SYS_PATH = "/opt/faceunlock/src"
DB = "/etc/faceunlock"
CFG = dict(threshold=0.42, device=0, ir_cmd="")
# Conservative: only call it a stranger if similarity is clearly below the unlock threshold.
MISMATCH_MAX = 0.30
MIN_DET = 0.70
MIN_FACE_PX = 80
BUSY_IGNORE = {"pipewire", "pipewire-pulse", "wireplumber", "xdg-desktop-por", "xdg-desktop-portal"}


def load_cfg():
    p = os.path.join(DB, "config")
    try:
        for line in open(p):
            line = line.split("#")[0].strip()
            if "=" in line:
                k, v = [x.strip() for x in line.split("=", 1)]
                if k in CFG:
                    if k == "device" and v.startswith("/"):
                        CFG[k] = v
                    else:
                        CFG[k] = type(CFG[k])(v)
    except FileNotFoundError:
        pass


def camera_busy(dev) -> str | None:
    path = dev if isinstance(dev, str) and dev.startswith("/") else f"/dev/video{int(dev)}"
    if not os.path.exists(path):
        return f"missing {path}"
    import subprocess
    try:
        r = subprocess.run(["fuser", "-v", path], capture_output=True, text=True, timeout=2)
    except Exception:
        return None
    # fuser prints holders on stderr
    text = (r.stdout or "") + "\n" + (r.stderr or "")
    holders = []
    for line in text.splitlines():
        parts = line.split()
        # typical: /dev/video0:  user  pid  ...  cmd
        if not parts:
            continue
        cmd = parts[-1].split("/")[-1] if parts else ""
        pid = None
        for tok in parts:
            if tok.isdigit():
                pid = tok
        if pid and cmd and cmd not in BUSY_IGNORE and "fuser" not in cmd:
            # ignore our own pid
            if pid != str(os.getpid()) and pid != str(os.getppid()):
                holders.append(f"{cmd}:{pid}")
    return ",".join(holders) if holders else None


def stamp_image(img, when: datetime, label: str | None = None):
    import cv2
    text = when.strftime("%Y-%m-%d %I:%M:%S %p ET").replace(" 0", " ")
    if label:
        text = f"{label}  {text}"
    x, y = 16, img.shape[0] - 18
    for dx, dy in ((-2, 0), (2, 0), (0, -2), (0, 2), (-1, -1), (1, 1)):
        cv2.putText(img, text, (x + dx, y + dy), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (0, 0, 0), 3, cv2.LINE_AA)
    cv2.putText(img, text, (x, y), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (255, 255, 255), 2, cv2.LINE_AA)
    return img


def save_frame(img, out_dir: str, when: datetime, prefix: str, suffix: str = "") -> str:
    import cv2
    os.makedirs(out_dir, mode=0o700, exist_ok=True)
    os.chmod(out_dir, 0o700)
    name = f"{prefix}_{when.strftime('%Y-%m-%d_%H-%M-%S')}{suffix}.jpg"
    path = os.path.join(out_dir, name)
    # If collision, add a counter
    i = 2
    while os.path.exists(path):
        path = os.path.join(out_dir, f"{prefix}_{when.strftime('%Y-%m-%d_%H-%M-%S')}{suffix}_{i}.jpg")
        i += 1
    cv2.imwrite(path, img, [int(cv2.IMWRITE_JPEG_QUALITY), 92])
    try:
        os.chmod(path, 0o600)
        uid = int(os.environ.get("PRESENCE_UID") or os.stat(os.path.expanduser("~")).st_uid)
        gid = int(os.environ.get("PRESENCE_GID") or os.stat(os.path.expanduser("~")).st_gid)
        os.chown(path, uid, gid)
        os.chown(out_dir, uid, gid)
    except Exception:
        pass
    return path


def grab(user: str, seconds: float = 1.6):
    import numpy as np
    sys.path.insert(0, SYS_PATH)
    import fu_core as F

    load_cfg()
    model_path = os.path.join(DB, f"{user}.npz")
    if not os.path.isfile(model_path):
        return dict(result="error", reason=f"no model for {user}", sim=None, det=None, frame=None)
    busy = camera_busy(CFG["device"])
    if busy:
        return dict(result="busy", reason=busy, sim=None, det=None, frame=None)

    m = np.load(model_path)
    E = m["emb"]
    E = E / (np.linalg.norm(E, axis=1, keepdims=True) + 1e-9)

    cap = F.open_cam(CFG["device"], CFG.get("ir_cmd", ""))
    if not cap.isOpened():
        return dict(result="error", reason="camera open failed", sim=None, det=None, frame=None)

    P = F.Pipeline()
    t0 = time.time()
    best = dict(sim=-1.0, det=0.0, w=0, frame=None, faces=0)
    frames = 0
    try:
        # drop a couple of buffered frames
        for _ in range(3):
            cap.read()
        while time.time() - t0 < seconds:
            ok, img = cap.read()
            if not ok:
                continue
            frames += 1
            f = P.largest(img)
            if f is None:
                if best["frame"] is None:
                    best["frame"] = img
                continue
            box, kps, det = f
            w = float(box[2] - box[0])
            emb = P.embed(img, kps)
            sim = float((E @ emb).max())
            best["faces"] += 1
            if sim > best["sim"] or (sim == best["sim"] and det > best["det"]):
                best.update(sim=sim, det=float(det), w=w, frame=img.copy())
    finally:
        cap.release()

    if frames == 0:
        return dict(result="error", reason="no frames", sim=None, det=None, frame=None)
    if best["sim"] < 0 or best["faces"] == 0:
        return dict(result="absent", reason="no face", sim=None, det=None, frame=best["frame"], frames=frames)

    sim, det, w = best["sim"], best["det"], best["w"]
    out = dict(sim=round(sim, 4), det=round(det, 4), face_px=int(w), frames=frames, frame=best["frame"])
    if sim >= CFG["threshold"] and det >= MIN_DET and w >= MIN_FACE_PX:
        out.update(result="match", reason="owner")
    elif sim <= MISMATCH_MAX and det >= MIN_DET and w >= MIN_FACE_PX:
        out.update(result="mismatch", reason="clear other face")
    else:
        out.update(result="uncertain", reason=f"sim={sim:.3f} det={det:.3f} w={int(w)}")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--user", default=os.environ.get("USER", ""))
    ap.add_argument("--seconds", type=float, default=1.6)
    ap.add_argument("--save-dir", default="")
    ap.add_argument("--prefix", default="intruder")
    ap.add_argument("--label", default="")
    ap.add_argument("--force-mismatch", action="store_true", help="Treat the result as mismatch (for dry-run tests)")
    ap.add_argument("--save-always", action="store_true")
    args = ap.parse_args()

    try:
        r = grab(args.user, args.seconds)
    except Exception as e:
        json.dump({"result": "error", "reason": f"{type(e).__name__}: {e}"}, sys.stdout)
        print()
        return 2

    frame = r.pop("frame", None)
    if args.force_mismatch and r.get("result") not in ("busy", "error", "absent"):
        r["result"] = "mismatch"
        r["reason"] = "force-mismatch " + str(r.get("reason") or "")
        r["forced"] = True
    elif args.force_mismatch and r.get("result") == "absent" and frame is not None:
        r["result"] = "mismatch"
        r["reason"] = "force-mismatch (no face; still saving dry-run frame)"
        r["forced"] = True

    saved = []
    should_save = (r.get("result") == "mismatch") or args.save_always
    if should_save and frame is not None and args.save_dir:
        when = datetime.now(ET)
        stamped = stamp_image(frame.copy(), when, args.label or None)
        saved.append(save_frame(stamped, args.save_dir, when, args.prefix, ""))
    r["saved"] = saved
    json.dump({k: v for k, v in r.items() if k != "frame"}, sys.stdout)
    print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
