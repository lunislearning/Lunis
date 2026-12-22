#!/usr/bin/env bash
# =====================================================================
#  Lunis - one-command SERVER installer (Ubuntu / Debian)
#
#  Run this ON your own Linux box (the machine that will BE the server).
#  It installs and auto-starts everything Lunis needs:
#    - the Lunis web app            (port 8090)
#    - llama.cpp + Qwen2.5-3B model    (port 8080)  the AI tutor
#    - LibreTranslate                  (port 5000)  offline translation
#  ...all as auto-restarting services that come back on reboot.
#
#  Usage:
#    git clone https://github.com/lunislearning/Lunis.git ~/lunis
#    cd ~/lunis && bash server/install.sh
#
#  Safe to re-run: it skips anything already installed.
#
#  It also makes the box broadcast its own Wi-Fi ("Lunis") at every boot, so
#  students' phones and tablets connect with no router and no internet:
#  they join "Lunis" and open http://10.42.0.1:8090.
#    LUNIS_HOTSPOT=0                 skip the hotspot (use a router instead)
#    LUNIS_HOTSPOT_SSID=<name>       Wi-Fi name        (default: Lunis)
#    LUNIS_HOTSPOT_PASSWORD=<pass>   8+ characters     (default: generated, shown at the end)
#
#  In a terminal it asks for a language and the Wi-Fi name first, then explains each step.
#    LUNIS_LANGUAGE=en|fr|es|de      choose the language without being asked
#    LUNIS_YES=1                     ask nothing (sudo may still want the password)
#  The words are in install-text.sh. What the programs print goes to
#  ~/.local/share/lunis/logs/setup.log.
#
#  NO INTERNET? Set LUNIS_OFFLINE_DIR to the "offline" folder of a Lunis offline
#  bundle (SD card / USB, built by packaging/build_offline.py). Everything that is
#  normally downloaded - the AI engine, the model, a Python for the translator, its
#  packages and the language models - then comes from that folder, and no system
#  packages are installed. lunis-installer-ubuntu.run sets it automatically.
# =====================================================================
set -euo pipefail

# --- where things live -------------------------------------------------
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(dirname "$SCRIPT_DIR")"
APP="$REPO/app"

MODEL_DIR="$HOME/models"
MODEL_FILE="qwen2.5-3b-instruct-q4_k_m.gguf"
MODEL_URL="${LUNIS_MODEL_URL:-https://huggingface.co/bartowski/Qwen2.5-3B-Instruct-GGUF/resolve/main/Qwen2.5-3B-Instruct-Q4_K_M.gguf?download=true}"
LLAMA_DIR="$HOME/llama.cpp"
LT_VENV="$HOME/libretranslate-venv"
UNIT_DIR="$HOME/.config/systemd/user"

# --- how it talks ------------------------------------------------------
# ui "text" is for the person at the screen; say / ok / note go to the log only.
. "$SCRIPT_DIR/install-text.sh"
LUNIS_HOME="$HOME/.local/share/lunis"
LOG="$LUNIS_HOME/logs/setup.log"
mkdir -p "$(dirname "$LOG")"
LANG_GUESS="${LC_ALL:-${LANG:-en}}"; LANG_GUESS="${LANG_GUESS%%[_.]*}"
# plain output from nmcli and friends, which this script reads
export LC_ALL=C.UTF-8
# LUNIS_UI=1 treats piped input as a person (used to test this script)
UI=0; if [ -t 0 ] && [ -t 1 ] || [ "${LUNIS_UI:-}" = "1" ]; then UI=1; fi
ASK=$UI; if [ -n "${LUNIS_YES:-}${LUNIS_ASKED:-}" ]; then ASK=0; fi

say()  { echo "==> $*" >> "$LOG"; }
ok()   { echo "    [ok] $*" >> "$LOG"; }
note() { echo "    [!] $*" >> "$LOG"; }
ui()   { printf '%b\n' "$*" | fold -s -w 74 | sed 's/^/  /'; }
title() { printf '\n  \033[1m%s\033[0m\n' "$*"; }
warn() { note "$*"; ui "\033[1;33m!\033[0m $*"; }
logo() {
    printf '  \033[0m    \033[0;38;5;17m▄▄\033[38;5;17;48;5;17m▀▀▀▀▀▀\033[0;38;5;17m▄▄\033[0m    \033[0m\n'
    printf '  \033[0m  \033[0;38;5;17m▄\033[38;5;17;48;5;17m▀▀▀▀\033[38;5;17;48;5;230m▀▀▀▀\033[38;5;17;48;5;17m▀▀▀▀\033[0;38;5;17m▄\033[0m  \033[0m\n'
    printf '  \033[0m \033[38;5;17;48;5;17m▀▀▀▀\033[38;5;220;48;5;230m▀\033[38;5;230;48;5;230m▀▀\033[38;5;230;48;5;220m▀▀\033[38;5;230;48;5;230m▀▀\033[38;5;220;48;5;230m▀\033[38;5;17;48;5;17m▀▀▀▀\033[0m \033[0m\n'
    printf '  \033[38;5;17;48;5;17m▀▀▀▀\033[38;5;220;48;5;230m▀\033[38;5;230;48;5;230m▀▀\033[38;5;230;48;5;220m▀\033[38;5;220;48;5;220m▀▀\033[38;5;230;48;5;220m▀\033[38;5;230;48;5;230m▀▀\033[38;5;220;48;5;230m▀\033[38;5;17;48;5;17m▀▀▀▀\033[0m   \033[1mLunis\033[0m\n'
    printf '  \033[38;5;17;48;5;17m▀▀▀▀\033[38;5;220;48;5;17m▀\033[38;5;230;48;5;230m▀\033[38;5;220;48;5;220m▀▀▀▀▀▀\033[38;5;230;48;5;230m▀\033[38;5;220;48;5;17m▀\033[38;5;17;48;5;17m▀▀▀▀\033[0m   www.lunislearning.org\n'
    printf '  \033[38;5;17;48;5;17m▀▀▀▀▀\033[38;5;230;48;5;17m▀\033[38;5;230;48;5;230m▀\033[38;5;220;48;5;220m▀▀▀▀\033[38;5;230;48;5;230m▀\033[38;5;230;48;5;17m▀\033[38;5;17;48;5;17m▀▀▀▀▀\033[0m\n'
    printf '  \033[0m \033[38;5;17;48;5;17m▀▀▀▀▀▀▀\033[38;5;220;48;5;220m▀▀\033[38;5;17;48;5;17m▀▀▀▀▀▀▀\033[0m \033[0m\n'
    printf '  \033[0m  \033[0;38;5;17m▀\033[38;5;17;48;5;17m▀▀▀▀▀▀▀▀▀▀▀▀\033[0;38;5;17m▀\033[0m  \033[0m\n'
    printf '  \033[0m    \033[0;38;5;17m▀▀\033[38;5;17;48;5;17m▀▀▀▀▀▀\033[0;38;5;17m▀▀\033[0m    \033[0m\n'
}
STEPS=8
step() {   # step 3 "title" "what it is for"
    # shellcheck disable=SC2059
    printf "\n  \033[1;36m$T_STEP\033[0m\n" "$1" "$STEPS" "$2"
    [ -z "${3:-}" ] || ui "$3"
    say "step $1: $2"
}
finished() { printf '  \033[1;32m✓ %s\033[0m\n' "${1:-$T_DONE}"; ok "${1:-done}"; }

# work [-f FILE BYTES] command...   Runs it with its output in the log, and shows the time
# it has taken (and, for a download, how much of FILE has arrived).
WORK_PID=""
work() {
    local file="" bytes=0 t0=$SECONDS rc=0 el pct
    if [ "$1" = "-f" ]; then file="$2"; bytes="$3"; shift 3; fi
    "$@" >> "$LOG" 2>&1 < /dev/null &
    WORK_PID=$!
    while kill -0 "$WORK_PID" 2>/dev/null; do
        if [ "$UI" = "1" ]; then
            el=$((SECONDS - t0)); pct=""
            if [ -n "$file" ] && [ -f "$file" ]; then
                pct="$(( $(stat -c %s "$file" 2>/dev/null || echo 0) * 100 / bytes ))%  "
            fi
            printf '\r  ... %s%d:%02d ' "$pct" $((el / 60)) $((el % 60))
        fi
        sleep 0.5
    done
    wait "$WORK_PID" || rc=$?
    WORK_PID=""
    if [ "$UI" = "1" ]; then printf '\r\033[K'; fi
    return $rc
}

SUDO_PID=""; HS_PAUSED=""
cleanup() {
    trap - ERR EXIT; set +e
    local p
    for p in $WORK_PID $SUDO_PID; do pkill -P "$p" 2>/dev/null; kill "$p" 2>/dev/null; done
    # the Wi-Fi was only paused to download: do not leave the classroom without it
    if [ -n "$HS_PAUSED" ]; then sudo -n nmcli -w 30 connection up "$HS_PAUSED" >> "$LOG" 2>&1; fi
    return 0
}
failed() {   # failed ["reason"]
    # a failure inside $(...) or a background job is reported by the main script
    if [ "$BASH_SUBSHELL" -gt 0 ]; then exit 1; fi
    cleanup
    title "$T_FAILED"
    ui "${1:-$T_FAIL_D}"
    if [ -z "${1:-}" ]; then echo; grep -v '^[[:space:]]*$' "$LOG" | tail -3 | cut -c1-160 | sed 's/^/    /'; fi
    echo; ui "$T_LOG"; echo "  $LOG"
    if [ "$UI" = "1" ]; then
        local a=n
        echo; printf '  %s ' "$T_AGAIN"; read -r a || a=n
        case "$a" in [nN]*) ;; *) export LUNIS_ASKED=1; exec bash "$SCRIPT_DIR/install.sh" ;; esac
    fi
    exit 1
}
set -E
trap 'failed' ERR
trap 'cleanup' EXIT
trap 'echo; exit 130' INT TERM

# --- language -----------------------------------------------------------
L="${LUNIS_LANGUAGE:-}"
if [ "$UI" = "1" ] && [ -z "${LUNIS_ASKED:-}" ]; then echo; logo; fi
if [ -z "$L" ] && [ "$ASK" = "1" ]; then
    printf '\n  Choose your language  -  Langue  -  Idioma  -  Sprache\n\n'
    printf '    1  English\n    2  Français\n    3  Español\n    4  Deutsch\n\n'
    case "$LANG_GUESS" in fr) D=2 ;; es) D=3 ;; de) D=4 ;; *) D=1 ;; esac
    while [ -z "$L" ]; do
        printf '  1-4 [%s]: ' "$D"; read -r a || a=""
        case "${a:-$D}" in 1) L=en ;; 2) L=fr ;; 3) L=es ;; 4) L=de ;; esac
    done
fi
case "${L:-$LANG_GUESS}" in fr|es|de) L="${L:-$LANG_GUESS}" ;; *) L=en ;; esac
"text_$L"
export LUNIS_LANGUAGE="$L"
echo "==== Lunis setup $(date '+%Y-%m-%d %H:%M')  $REPO" >> "$LOG"

OFFLINE="${LUNIS_OFFLINE_DIR:-}"
if [ -n "$OFFLINE" ]; then
    [ -d "$OFFLINE/linux" ] || { echo "LUNIS_OFFLINE_DIR=$OFFLINE is not a Lunis offline bundle (no linux/ folder)"; exit 1; }
    OFFLINE="$(cd "$OFFLINE" && pwd)"
    say "Offline install from: $OFFLINE"
fi

# --- the Wi-Fi card, and any Lunis Wi-Fi that is already here ------------
HS_CON="Lunis-Hotspot"
HS_FILE="$LUNIS_HOME/hotspot.json"
saved_wifi() {
    [ -f "$HS_FILE" ] || return 0
    python3 -c 'import json,sys; print(json.load(open(sys.argv[1])).get(sys.argv[2]) or "")' "$HS_FILE" "$1" 2>/dev/null || true
}
# An access point set up earlier, by this installer or by hand.
find_ap() {
    local name type
    command -v nmcli >/dev/null 2>&1 || return 0
    while IFS=: read -r name type; do
        [ "$type" = "802-11-wireless" ] || continue
        if [ "$(nmcli -g 802-11-wireless.mode connection show "$name" 2>/dev/null)" = "ap" ]; then echo "$name"; return 0; fi
    done < <(nmcli -t -f NAME,TYPE connection show 2>/dev/null)
}
is_on() { [ "$(nmcli -g GENERAL.STATE connection show "$1" 2>/dev/null)" = "activated" ]; }
# Why this computer can not make its own Wi-Fi: prints the name of a T_W_ text, or nothing.
WIFI_DEV="${LUNIS_HOTSPOT_IFACE:-}"
if [ -z "$WIFI_DEV" ] && command -v nmcli >/dev/null 2>&1; then
    WIFI_DEV=$(nmcli -t -f DEVICE,TYPE device 2>/dev/null | awk -F: '$2=="wifi" && !d {d=$1} END {print d}')
fi
wifi_problem() {
    if ! command -v nmcli >/dev/null 2>&1; then echo T_W_NONM
    elif [ -z "$WIFI_DEV" ]; then echo T_W_NOCARD
    elif nmcli -t -f DEVICE,STATE device | grep -q "^$WIFI_DEV:unmanaged"; then echo T_W_UNMANAGED
    elif command -v iw >/dev/null 2>&1 && ! iw list 2>/dev/null | grep -q '^[[:space:]]*\* AP$'; then echo T_W_NOAP
    fi
}
EXISTING=$(find_ap)

# --- hello, and the Wi-Fi name --------------------------------------------
good_name() { [ -n "$1" ] && [ "$(printf %s "$1" | wc -c)" -le 32 ] && [[ "$1" != *[\"\\]* ]]; }
good_pass() { [ ${#1} -ge 8 ] && [ ${#1} -le 63 ] && [[ "$1" != *[\"\\]* ]] && ! printf %s "$1" | LC_ALL=C grep -q '[^ -~]'; }
if [ "$ASK" = "1" ]; then
    title "$T_HELLO"; echo
    ui "$T_INTRO"; echo; ui "$T_EXPECT"; echo; ui "$T_KEEP"
    if [ "${LUNIS_HOTSPOT:-1}" != "0" ] && [ -z "${LUNIS_HOTSPOT_SSID:-}${LUNIS_HOTSPOT_PASSWORD:-}" ] &&
       [ -z "$(wifi_problem)" ] && { [ -z "$EXISTING" ] || [ -f "$HS_FILE" ]; }; then
        N0=$(saved_wifi ssid); P0=$(saved_wifi password); KEEP=0
        if [ -n "$EXISTING" ] && [ -n "$N0" ] && [ -n "$P0" ]; then KEEP=1; fi
        N0="${N0:-Lunis}"; P0="${P0:-lunis$(shuf -i 1000-9999 -n 1)}"
        title "$T_WIFI_ASK"
        if [ "$KEEP" = "1" ]; then ui "$T_WIFI_SAME"; else ui "$T_WIFI_WHY"; fi
        echo
        while :; do
            printf '  %s [%s]: ' "$T_NAME" "$N0"; read -r N || N=""; N="${N:-$N0}"
            if good_name "$N"; then break; fi; ui "$T_BADNAME"
        done
        while :; do
            printf '  %s [%s]: ' "$T_PASS" "$P0"; read -r P || P=""; P="${P:-$P0}"
            if good_pass "$P"; then break; fi; ui "$T_BADPASS"
        done
        if [ "$KEEP" = "0" ] || [ "$N" != "$N0" ] || [ "$P" != "$P0" ]; then
            export LUNIS_HOTSPOT_SSID="$N" LUNIS_HOTSPOT_PASSWORD="$P"
        fi
    fi
fi
# The admin password once, now, while someone is here. Setup takes longer than sudo
# remembers it, so keep it fresh: the Wi-Fi at the end needs it again.
if ! sudo -n true 2>/dev/null; then
    echo; ui "$T_SUDO"; echo
    sudo -v || failed
fi
( trap - ERR; while sudo -n true 2>/dev/null; do sleep 50; done ) &
SUDO_PID=$!

# A single Wi-Fi card can not be the Lunis Wi-Fi and be online at once. On an update, pause
# the Lunis Wi-Fi so the computer can go back to its own network for the downloads.
online() {
    python3 -c 'import urllib.request as u, urllib.error as e
try: u.urlopen("https://github.com", timeout=8)
except e.HTTPError: pass'
}
if [ -z "$OFFLINE" ] && command -v python3 >/dev/null 2>&1 && ! online >> "$LOG" 2>&1; then
    if [ -n "$EXISTING" ] && [ -z "${SSH_CONNECTION:-}" ] && is_on "$EXISTING"; then
        say "pausing the Lunis Wi-Fi to go online"
        HS_PAUSED="$EXISTING"
        sudo nmcli connection down "$EXISTING" >> "$LOG" 2>&1 || true
        for _ in 1 2 3 4 5 6; do sleep 5; if online >> "$LOG" 2>&1; then break; fi; done
    fi
    online >> "$LOG" 2>&1 || failed "$T_NONET"
fi

# --- 1. system packages ------------------------------------------------
step 1 "$T_PKG" "$T_PKG_D"
if [ -n "$OFFLINE" ]; then
    ok "skipped (offline install - nothing to download)"
    command -v python3 >/dev/null || failed "python3 is missing - every Ubuntu has it; install it first"
else
    # a new Ubuntu is often busy updating itself: wait for it instead of failing
    apt_get() { sudo env DEBIAN_FRONTEND=noninteractive NEEDRESTART_SUSPEND=1 apt-get -o DPkg::Lock::Timeout=900 "$@"; }
    work apt_get update -y || note "apt-get update reported a problem"
    work apt_get install -y python3 python3-venv git curl build-essential cmake iw
    # hotspot pieces, only where NetworkManager runs (desktop Ubuntu); never install it on a server that doesn't use it
    if command -v nmcli >/dev/null 2>&1; then work apt_get install -y dnsmasq-base; fi
fi
finished

# --- 2. build llama.cpp (the AI engine) --------------------------------
step 2 "$T_ENGINE" "$T_ENGINE_D"
if [ -x "$LLAMA_DIR/build/bin/llama-server" ]; then
    finished "$T_ALREADY"
elif [ -n "$OFFLINE" ]; then
    # the official prebuilt Linux CPU release: picks the best kernel for this CPU at run time
    say "Installing the AI engine (llama.cpp) from the bundle"
    TGZ=$(ls "$OFFLINE"/linux/llama-*-bin-ubuntu-x64.tar.gz 2>/dev/null | head -1)
    [ -n "$TGZ" ] || failed "the offline bundle has no llama-*-bin-ubuntu-x64.tar.gz"
    TMPX=$(mktemp -d)
    tar -xzf "$TGZ" -C "$TMPX"
    SRV=$(find "$TMPX" -name llama-server -type f | head -1)
    mkdir -p "$LLAMA_DIR/build/bin"
    cp -a "$(dirname "$SRV")"/. "$LLAMA_DIR/build/bin/"
    rm -rf "$TMPX"
    "$LLAMA_DIR/build/bin/llama-server" --version >/dev/null 2>&1 && finished || warn "llama-server installed but would not run - check: $LLAMA_DIR/build/bin/llama-server --version"
else
    say "Building llama.cpp"
    build_engine() {
        if [ -d "$LLAMA_DIR/.git" ]; then (cd "$LLAMA_DIR" && git pull --ff-only || true)
        else rm -rf "$LLAMA_DIR.part" && git clone --depth 1 https://github.com/ggml-org/llama.cpp "$LLAMA_DIR.part" && mv "$LLAMA_DIR.part" "$LLAMA_DIR"; fi &&
        cmake -S "$LLAMA_DIR" -B "$LLAMA_DIR/build" -DCMAKE_BUILD_TYPE=Release &&
        cmake --build "$LLAMA_DIR/build" -j "$(nproc)" --config Release
    }
    work build_engine
    finished
fi

# --- 3. download the model (~1.9 GB, one time) -------------------------
step 3 "$T_MODEL" "$T_MODEL_D"
mkdir -p "$MODEL_DIR"
MODEL_BYTES=1929903264
if [ -f "$MODEL_DIR/$MODEL_FILE" ]; then
    finished "$T_ALREADY"
elif [ -n "$OFFLINE" ]; then
    say "Copying the Qwen2.5-3B model from the bundle (~1.9 GB)"
    [ -f "$OFFLINE/models/$MODEL_FILE" ] || failed "the offline bundle has no models/$MODEL_FILE"
    work -f "$MODEL_DIR/$MODEL_FILE.part" "$MODEL_BYTES" cp "$OFFLINE/models/$MODEL_FILE" "$MODEL_DIR/$MODEL_FILE.part"
    mv "$MODEL_DIR/$MODEL_FILE.part" "$MODEL_DIR/$MODEL_FILE"
    finished
else
    say "Downloading the Qwen2.5-3B model (~1.9 GB - this can take a while)"
    work -f "$MODEL_DIR/$MODEL_FILE.part" "$MODEL_BYTES" curl -sS -L --fail --retry 5 -C - -o "$MODEL_DIR/$MODEL_FILE.part" "$MODEL_URL"
    mv "$MODEL_DIR/$MODEL_FILE.part" "$MODEL_DIR/$MODEL_FILE"
    finished
fi

# --- 4. LibreTranslate (offline translation) ---------------------------
step 4 "$T_TRANS" "$T_TRANS_D"
if [ -x "$LT_VENV/bin/libretranslate" ]; then
    ok "LibreTranslate already installed"
elif [ -n "$OFFLINE" ]; then
    # The bundle's packages are built for Python 3.12, and a fresh Ubuntu may have a
    # different python3 and no python3-venv. So it carries its own small Python.
    say "Installing LibreTranslate from the bundle"
    PYTGZ=$(ls "$OFFLINE"/linux/cpython-3.12*-x86_64-unknown-linux-gnu-install_only.tar.gz 2>/dev/null | head -1)
    [ -n "$PYTGZ" ] || failed "the offline bundle has no cpython-3.12 tarball"
    LT_PYHOME="$HOME/.local/share/lunis/python"
    rm -rf "$LT_PYHOME"; mkdir -p "$LT_PYHOME"
    tar -xzf "$PYTGZ" -C "$LT_PYHOME" --strip-components=1
    "$LT_PYHOME/bin/python3" -m venv "$LT_VENV"
    work "$LT_VENV/bin/python" -m pip install --disable-pip-version-check --no-index \
        --find-links "$OFFLINE/linux/wheels" libretranslate
    ok "LibreTranslate installed"
else
    say "Installing LibreTranslate in its own virtualenv"
    work python3 -m venv "$LT_VENV"
    work "$LT_VENV/bin/pip" install --upgrade pip
    work "$LT_VENV/bin/pip" install libretranslate
    ok "LibreTranslate installed"
fi
# Language models (+ the sentence-splitting models): now, not on first start - the
# classroom box may never see the internet again.
if [ -n "$OFFLINE" ]; then
    mkdir -p "$HOME/.local/share/argos-translate"
    cp -a "$OFFLINE/argos-translate/." "$HOME/.local/share/argos-translate/"
    if work "$LT_VENV/bin/python" "$SCRIPT_DIR/lt_models.py" --check en fr es de; then finished; else warn "$T_NOTRANS"; fi
else
    if work "$LT_VENV/bin/python" "$SCRIPT_DIR/lt_models.py" en fr es de; then finished; else warn "$T_NOTRANS"; fi
fi

# --- 5. lesson videos + the transcripts the tutor reads ----------------
# The videos are not in the git repo (CC BY-NC-SA, ~570 MB; see NOTICE.md).
# They are published as a release asset and fetched here, so one command gets
# both the code and the content. If the download fails the install continues:
# everything except the video lessons works without them.
fetch_videos() { ( cd "$REPO" && python3 scripts/fetch_content.py --download ); }
make_lessons() { ( cd "$REPO" && python3 app/prep.py ); }
step 5 "$T_VIDEOS" "$T_VIDEOS_D"
if [ -n "$OFFLINE" ]; then
    warn "offline install - lesson videos not downloaded"
    warn "copy the content bundle from a USB stick later:"
    warn "  LUNIS_CONTENT_URL=file:///media/usb/lunis-content.tar.gz python3 scripts/fetch_content.py --download"
elif work fetch_videos; then
    finished
else
    warn "$T_NOVIDEO"
fi

step 6 "$T_LESSONS" "$T_LESSONS_D"
if [ -d "$REPO/content" ] && ls "$REPO/content"/*.srt >/dev/null 2>&1; then
    work make_lessons || note "prep.py had a hiccup (non-fatal)"
    finished
else
    note "no lesson videos present - skipping transcripts"
    finished
fi

# --- 6. create the auto-start services ---------------------------------
step 7 "$T_START" "$T_START_D"
mkdir -p "$UNIT_DIR"

cat > "$UNIT_DIR/lunis-llama.service" <<EOF
[Unit]
Description=llama.cpp (Qwen2.5-3B) for Lunis
After=network.target
[Service]
Type=simple
ExecStart=$LLAMA_DIR/build/bin/llama-server -m $MODEL_DIR/$MODEL_FILE --host 127.0.0.1 --port 8080 -c 4096 -t $(nproc)
Restart=always
RestartSec=5
[Install]
WantedBy=default.target
EOF

cat > "$UNIT_DIR/lunis-translate.service" <<EOF
[Unit]
Description=LibreTranslate for Lunis
After=network.target
[Service]
Type=simple
ExecStart=$LT_VENV/bin/libretranslate --host 127.0.0.1 --port 5000 --load-only en,fr,es,de
Restart=always
RestartSec=5
[Install]
WantedBy=default.target
EOF

cat > "$UNIT_DIR/lunis.service" <<EOF
[Unit]
Description=Lunis math tutor web app
After=network.target lunis-llama.service lunis-translate.service
[Service]
Type=simple
WorkingDirectory=$APP
ExecStart=/usr/bin/python3 $APP/server.py
Restart=always
RestartSec=3
[Install]
WantedBy=default.target
EOF
ok "service files written to $UNIT_DIR"

# --- 7. enable + start -------------------------------------------------
say "Enabling and starting everything"
loginctl enable-linger "$USER" >/dev/null 2>&1 || note "could not enable linger (services still start while you're logged in)"
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
systemctl --user daemon-reload >> "$LOG" 2>&1
systemctl --user enable --now lunis-llama lunis-translate lunis >> "$LOG" 2>&1
# on an upgrade the web app is already running the old code; "enable --now" leaves it alone
systemctl --user restart lunis
ok "services enabled (they now start on boot)"
CODE=000
for i in $(seq 1 20); do
    CODE=$(python3 -c 'import urllib.request as u
try: print(u.urlopen("http://127.0.0.1:8090/", timeout=3).status)
except Exception: print("000")' 2>/dev/null || echo 000)
    [ "$CODE" = "200" ] && break
    sleep 1
done
if [ "$CODE" = "200" ]; then
    # A new server starts in the language chosen above. One that is already in use refuses
    # this and keeps its own.
    python3 - "$L" >> "$LOG" 2>&1 <<'EOF' || note "could not set the language - it can be picked when Lunis opens"
import json, sys, urllib.request as u
url = "http://127.0.0.1:8090/api/setup"
if not json.load(u.urlopen(url, timeout=5)).get("configured"):
    u.urlopen(u.Request(url, json.dumps({"base_lang": sys.argv[1]}).encode(),
                        {"Content-Type": "application/json"}), timeout=5)
    print("language set to", sys.argv[1])
EOF
fi
# Lunis with its logo in the app list, and on the desktop where there is one
if command -v xdg-open >/dev/null 2>&1; then
    APPS="$HOME/.local/share/applications"; mkdir -p "$APPS"
    printf '[Desktop Entry]\nType=Application\nName=Lunis\nExec=xdg-open http://127.0.0.1:8090/\nIcon=%s\nTerminal=false\nCategories=Education;\n' \
        "$APP/static/lunis-180.png" > "$APPS/lunis.desktop"
    DESK=$(xdg-user-dir DESKTOP 2>/dev/null || true)
    if [ -n "$DESK" ] && [ -d "$DESK" ] && [ "$DESK" != "$HOME" ]; then
        cp "$APPS/lunis.desktop" "$DESK/lunis.desktop" && chmod +x "$DESK/lunis.desktop" || true
        gio set "$DESK/lunis.desktop" metadata::trusted true >> "$LOG" 2>&1 || true
    fi
fi
finished

# --- 8. classroom Wi-Fi hotspot ---------------------------------------
# A persistent NetworkManager access point: comes up at every boot without anyone
# logging in. NetworkManager's "shared" mode makes the box a small router - DHCP and
# DNS for the students' devices, and NAT out of the wired port when that has
# internet. Students open http://lunis.lan (or http://10.42.0.1:8090).
# With a single Wi-Fi card the box can't be a hotspot AND join another Wi-Fi; the
# hotspot gets the higher priority at boot. For updates over home Wi-Fi run
#   sudo nmcli connection down Lunis-Hotspot     (it comes back at the next boot)
#
#   LUNIS_HOTSPOT_IFACE=wlx...   which Wi-Fi card to use (default: the first one;
#                                pick a USB adapter if the built-in card has a weak
#                                or missing antenna)
#
# HOTSPOT_ON: the Wi-Fi is set up. HS_LIVE: it is on right now. HS_WHY: why not.
DEV_CON=""; HOTSPOT_ON=0; HS_LIVE=0; HS_WHY=""; HS_PASS=""
HS_SSID="${LUNIS_HOTSPOT_SSID:-Lunis}"
if [ "${LUNIS_HOTSPOT:-1}" != "0" ]; then
    step 8 "$T_WIFI" "$T_WIFI_D"
    if [ -n "$EXISTING" ] && [ -z "${LUNIS_HOTSPOT_SSID:-}${LUNIS_HOTSPOT_PASSWORD:-}" ]; then
        HS_CON="$EXISTING"
        HS_SSID=$(nmcli -g 802-11-wireless.ssid connection show "$HS_CON")
        HS_PASS=$(sudo nmcli -s -g 802-11-wireless-security.psk connection show "$HS_CON" 2>/dev/null || true)
        ok "keeping the existing hotspot '$HS_CON' (Wi-Fi \"$HS_SSID\")"
        HOTSPOT_ON=1
    else
        W=$(wifi_problem)
        if [ -n "$W" ]; then
            HS_WHY="${!W}"
        else
            HS_PASS="${LUNIS_HOTSPOT_PASSWORD:-$(saved_wifi password)}"
            if ! good_pass "$HS_PASS"; then
                if [ -n "$HS_PASS" ]; then warn "$T_BADPASS"; fi
                HS_PASS="lunis$(shuf -i 1000-9999 -n 1)"
            fi
            if [ -n "$EXISTING" ]; then sudo nmcli connection delete "$EXISTING" >/dev/null 2>&1 || true; fi
            sudo nmcli connection delete "$HS_CON" >/dev/null 2>&1 || true
            HS_PAUSED=""
            # 2.4 GHz WPA2-AES: what the oldest, cheapest phones and tablets can join
            sudo nmcli connection add type wifi ifname "$WIFI_DEV" con-name "$HS_CON" ssid "$HS_SSID" \
                connection.autoconnect yes connection.autoconnect-priority 100 \
                802-11-wireless.mode ap 802-11-wireless.band bg \
                ipv4.method shared ipv4.addresses 10.42.0.1/24 ipv6.method disabled \
                wifi-sec.key-mgmt wpa-psk wifi-sec.proto rsn wifi-sec.pairwise ccmp wifi-sec.group ccmp \
                wifi-sec.psk "$HS_PASS" >/dev/null
            ok "hotspot \"$HS_SSID\" on $WIFI_DEV saved - it starts at every boot"
            HOTSPOT_ON=1
        fi
    fi

    if [ "$HOTSPOT_ON" = "1" ]; then
        # Friendly address: lunis.lan resolves to the box, and port 80 is redirected
        # to the app, so students type http://lunis.lan - no IP, no :8090.
        printf 'address=/lunis.lan/10.42.0.1\naddress=/lunis.box/10.42.0.1\n' |
            sudo tee /etc/NetworkManager/dnsmasq-shared.d/lunis.conf >/dev/null
        sudo tee /etc/NetworkManager/dispatcher.d/90-lunis-port80 >/dev/null <<EOF
#!/bin/sh
# Lunis: students can type http://lunis.lan instead of http://10.42.0.1:8090
IFACE="\$1"; ACTION="\$2"
[ "\$CONNECTION_ID" = "$HS_CON" ] || exit 0
command -v iptables >/dev/null 2>&1 || exit 0
RULE="PREROUTING -i \$IFACE -p tcp --dport 80 -j REDIRECT --to-ports 8090"
case "\$ACTION" in
  up)   iptables -t nat -C \$RULE 2>/dev/null || iptables -t nat -A \$RULE ;;
  down) iptables -t nat -D \$RULE 2>/dev/null || true ;;
esac
exit 0
EOF
        sudo chmod 755 /etc/NetworkManager/dispatcher.d/90-lunis-port80
        mkdir -p "$(dirname "$HS_FILE")"
        printf '{\n  "enabled": true,\n  "ssid": "%s",\n  "password": "%s",\n  "connection": "%s"\n}\n' \
            "$HS_SSID" "$HS_PASS" "$HS_CON" > "$HS_FILE"
        # (Re)start it so the name and redirect take effect - unless that would cut
        # off the person running the installer over this same Wi-Fi card.
        HS_DEV=$(nmcli -g connection.interface-name connection show "$HS_CON" 2>/dev/null || true)
        HS_DEV="${HS_DEV:-$WIFI_DEV}"
        DEV_CON=$(nmcli -t -f DEVICE,CONNECTION device 2>/dev/null | awk -F: -v d="$HS_DEV" '$1==d{print $2}' || true)
        if [ -n "${SSH_CONNECTION:-}" ] && [ -n "$DEV_CON" ] && [ "$DEV_CON" != "$HS_CON" ]; then
            HS_WHY="$T_W_SSH"
        else
            # Turn it on and make sure it stays on. The card may first have to let go of the
            # network it was using, or be switched on.
            start_wifi() {
                local i
                sudo nmcli radio wifi on || true
                for i in 1 2 3 4; do
                    if [ "$i" -gt 1 ]; then sleep 5; fi
                    sudo nmcli -w 30 connection up "$HS_CON" || continue
                    sleep 3
                    if is_on "$HS_CON"; then return 0; fi
                done
                return 1
            }
            if work start_wifi; then HS_LIVE=1; HS_PAUSED=""; else HS_WHY="$T_W_START"; fi
        fi
    fi
    if [ "$HS_LIVE" = "1" ]; then finished; else warn "$T_WIFI_OFF $HS_WHY"; fi
fi

# --- 9. what to do now ---------------------------------------------------
IP=$(hostname -I 2>/dev/null | awk '{print $1}' || true)
echo; echo "  ------------------------------------------------------------------------"
if [ "$CODE" = "200" ]; then title "$T_READY"; else title "$T_SLOW"; echo "  systemctl --user status lunis"; fi
echo
G='\033[1;32m'; Z='\033[0m'
if [ "$HOTSPOT_ON" = "1" ]; then
    if [ "$HS_LIVE" = "1" ]; then ui "$T_WIFI_ON"; else ui "$T_WIFI_LATER"; fi
    echo
    printf "    %s  $G%s$Z\n" "$T_JOIN" "$HS_SSID"
    printf "       %s  $G%s$Z\n" "$T_WITH" "$HS_PASS"
    printf "    %s  ${G}http://lunis.lan$Z\n" "$T_OPEN"
    printf '       %s  http://10.42.0.1:8090\n' "$T_ELSE"
else
    ui "$T_NOWIFI"
    printf "    ${G}http://%s:8090$Z\n" "${IP:-127.0.0.1}"
fi
echo; ui "$T_HERE  http://127.0.0.1:8090"
if command -v xdg-open >/dev/null 2>&1; then ui "$T_APP"; fi
if [ "$HS_LIVE" = "1" ] && [ -n "$DEV_CON" ] && [ "$DEV_CON" != "--" ] && [ "$DEV_CON" != "$HS_CON" ]; then
    echo; ui "$T_OFFLINE_NOW"; echo "    sudo nmcli connection down $HS_CON"
fi
echo
if [ "$UI" = "1" ] && [ "$CODE" = "200" ] && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] && command -v xdg-open >/dev/null 2>&1; then
    printf '  %s ' "$T_BROWSER"; read -r _ || true
    xdg-open http://127.0.0.1:8090/ >/dev/null 2>&1 &
fi
