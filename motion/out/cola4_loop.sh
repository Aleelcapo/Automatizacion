#!/bin/bash
# Corre la cola HQ hasta terminar; registra cada paso en out/cola4.log
cd /home/user/Automatizacion/motion
fallos=0
while true; do
  r=$(bash out/cola4.sh | grep -E "PARTE|FALLO|ARMADO|NADA" | tail -1)
  echo "$(date '+%F %T') $r" >> out/cola4.log
  case "$r" in
    NADA*) break ;;
    FALLO*) fallos=$((fallos+1)); [ $fallos -ge 3 ] && break; sleep 10 ;;
    *) fallos=0 ;;
  esac
done
echo "$(date '+%F %T') FIN" >> out/cola4.log
