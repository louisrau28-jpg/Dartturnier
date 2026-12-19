#!/bin/bash
# Richtet die Scheibenbox unter Linux so ein, dass sie bei jedem Einschalten von selbst startet.
# Aufruf im Ordner mit box.py:  bash install.sh
set -e
D="$(cd "$(dirname "$0")" && pwd)"
PY="$(command -v python3)"
sudo tee /etc/systemd/system/scheibenbox.service >/dev/null <<EOF
[Unit]
Description=CVJM Scheibenbox
After=network-online.target
Wants=network-online.target

[Service]
User=$(id -un)
ExecStart="$PY" "$D/box.py"
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable scheibenbox
sudo systemctl restart scheibenbox
echo "Fertig. Bedienseite: http://$(hostname -I | awk '{print $1}'):8090"
