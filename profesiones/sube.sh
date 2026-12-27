#!/bin/bash
# uso: ./sube.sh "mensaje"  — guarda todo profesiones/ y lo sube a la rama actual
cd "$(dirname "$0")/.."; git add -A profesiones ${NO:+":!$NO"}; git commit -qm "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01LR1gzKeEmz783wVZ7qMqLL"; B=$(git branch --show-current); git fetch -q origin $B && git rebase -q --autostash FETCH_HEAD && git push -q -u origin $B 2>/dev/null; git status -sb | head -3
