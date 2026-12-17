#!/bin/sh
# Release do template de Instagram (tag instagram-vX.Y.Z). Roda na máquina local: o GitHub Actions não tem o VectorCraft.
#
# Antes, no VectorCraft (ver templates/instagram/CHANGELOG.md, "Como gerar"):
#   downloads/Instagram-Bolsas.vectorcraft   uma prancheta por variante das lâminas de Bolsas
#
# Uso: sh downloads/instagram.sh            confere o arquivo
#      sh downloads/instagram.sh --publicar também cria a tag e a release no GitHub
# Precisa de: gh.
set -e
cd "$(dirname "$0")/.."
V=$(grep -m1 '^## ' templates/instagram/CHANGELOG.md | sed 's/^## *//; s/ .*//')
f=downloads/Instagram-Bolsas.vectorcraft
[ -f "$f" ] || { echo "falta $f (gerar no VectorCraft)"; exit 1; }

ls -l "$f"

if [ "$1" = "--publicar" ]; then
  git tag "instagram-v$V" && git push origin "instagram-v$V"
  sed -n "/^## $V/,/^## /p" templates/instagram/CHANGELOG.md | sed '1d;$d' > downloads/notas.md
  gh release create "instagram-v$V" --title "Instagram $V" --notes-file downloads/notas.md "$f"
  rm downloads/notas.md
fi
