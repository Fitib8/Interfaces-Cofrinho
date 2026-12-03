#!/usr/bin/env bash
# Publica o Cofrinho 2.0 no GitHub em etapas (7 commits) e envia tudo.
# USO: dentro da pasta do projeto (onde está o index.html), rode:  bash publicar.sh
set -e

REPO_URL="${REPO_URL:-https://github.com/brennorobson2008-svg/Interfaces-Cofrinho.git}"

if [ ! -f index.html ]; then
  echo "❌ Rode este script dentro da pasta do projeto (onde está o index.html)."; exit 1
fi
if ! command -v git >/dev/null 2>&1; then
  echo "❌ O Git não está instalado. Baixe em https://git-scm.com e instale."; exit 1
fi

# Pergunta nome e e-mail só se o Git ainda não souber
if [ -z "$(git config user.name)" ]; then
  read -r -p "Seu nome: " NOME; git config --global user.name "$NOME"
fi
if [ -z "$(git config user.email)" ]; then
  read -r -p "Seu e-mail (o mesmo do GitHub): " EMAIL; git config --global user.email "$EMAIL"
fi

git init -q 2>/dev/null || true
git symbolic-ref HEAD refs/heads/main

commit() { # $1 = mensagem, demais = arquivos
  msg="$1"; shift
  git add -- "$@"
  if git diff --cached --quiet; then echo "• (nada novo) $msg"; else git commit -q -m "$msg" && echo "✔ $msg"; fi
}

commit "docs: README inicial com objetivo, estrutura e paletas do projeto" README.md
commit "feat: identidade visual - logo e ilustrações SVG do carrossel" assets/
commit "feat: paletas de cores e CSS base (tokens, temas claro/escuro/alto contraste)" css/style.css
commit "feat: estrutura HTML semântica da página principal (hero, cartões, glossário, calculadora, contato, rodapé)" index.html
commit "feat: JavaScript - acessibilidade, carrossel, glossário com abas e busca, calculadora, formulários, login e cadastro" js/main.js
commit "feat: página de login e cadastro simulados com validação" login.html
commit "test: script de análise de contraste WCAG e resultados" contraste.py contraste.txt

echo
echo "⬆️  Enviando para o GitHub... (se abrir uma janela no navegador, faça login e autorize)"
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"
git push -u origin main

echo
echo "✅ Pronto! Código enviado."
echo "Agora ative o site: no GitHub, Settings > Pages > Branch: main > Save."
echo "Seu site ficará em: https://brennorobson2008-svg.github.io/Interfaces-Cofrinho/"
