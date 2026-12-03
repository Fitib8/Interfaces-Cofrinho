# 🐷 Cofrinho 2.0 — Educação financeira para adolescentes

O Cofrinho 2.0 é uma plataforma educativa criada para ensinar adolescentes de 14 a 17 anos a controlar, poupar e investir seu dinheiro de forma simples e prática.
Por meio de glossário interativo, quiz e simulador de juros compostos, o site transforma conceitos financeiros complexos em aprendizado acessível para o dia a dia.
Seu grande diferencial está na construção em código puro e altamente inclusivo, contando com painel completo de acessibilidade (WCAG 2.2), modo escuro e alto contraste.Cofrinho 2.0: educação financeira descomplicada e acessível para quem quer assumir o controle do próprio futuro hoje.

> ⚠️ Projeto **100% educativo e fictício**: o login é uma simulação, nenhum dado real é coletado e a calculadora não é recomendação de investimento.

**Site publicado:** https://brennorobson2008-svg.github.io/Interfaces-Cofrinho/
**Repositório:** https://github.com/brennorobson2008-svg/Interfaces-Cofrinho

---

## ✨ Recursos

| Recurso | Descrição |
|---|---|
| Carrossel | 3 slides ilustrados (SVG), com setas, bolinhas, pausa e teclado (← →) |
| Cartões e cartões explicativos | 3 passos com "Ver exemplo" expansível |
| Abas + pesquisa | Glossário com 13 termos, 5 categorias e busca que ignora acentos |
| Quiz | 5 perguntas de múltipla escolha com resultado e explicação de cada resposta |
| Voltar ao topo | Botão flutuante, acessível por teclado |
| Calculadora | Juros compostos com aportes mensais: total, valor guardado e juros |
| Contato | Formulário com validação e mensagens de erro acessíveis |
| Login e cadastro | Página com abas Entrar/Cadastrar, simulada, com validação, mostrar/ocultar senha e força da senha. Nenhuma senha é guardada |
| Modo claro/escuro | Alternância no cabeçalho, respeita a preferência do sistema |
| Painel de acessibilidade (♿) | Tema, fonte A−/A/A+, alto contraste, fonte fácil de ler, reduzir animações |
| Rodapé | Navegação, nota de acessibilidade e aviso legal |

## 📁 Estrutura de pastas

```
cofrinho/
├── index.html        # página principal
├── login.html        # login e cadastro (simulados)
├── css/style.css     # estilos, temas (claro/escuro/alto contraste) e responsividade
├── js/main.js        # toda a lógica em JavaScript puro
├── assets/           # logo e 3 ilustrações SVG do carrossel
├── contraste.py      # calculadora de contraste WCAG
└── README.md
```

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (Grid, Flexbox, variáveis CSS, `clamp()`)
- JavaScript ES6 puro
- **Nenhum framework CSS** e nenhuma dependência
- Python 3 (apenas para o script de contraste)

## 🚀 Como executar

1. Baixe ou clone o repositório:
   ```bash
   git clone https://github.com/brennorobson2008-svg/Interfaces-Cofrinho.git
   cd Interfaces-Cofrinho
   ```
2. Abra o arquivo `index.html` em qualquer navegador moderno. Não precisa de servidor nem de instalação.
3. Para ver o contraste das cores: `python3 contraste.py`

---

## 🧱 Construção passo a passo

1. **Planejamento.** Definição do público (14 a 17 anos), do tema (educação financeira), do nome (Cofrinho 2.0) e dos recursos obrigatórios, mais dois extras: calculadora de juros compostos e glossário com busca.
2. **Identidade visual.** Escolha de azul (confiança), verde (crescimento) e dourado (valor). Definição das três paletas e cálculo do contraste de cada par com o `contraste.py`, antes de escrever o CSS.
3. **HTML semântico.** `header`, `nav`, `main`, `section` com `aria-labelledby`, `footer`, link "Pular para o conteúdo", idioma `pt-BR` e meta `viewport`.
4. **CSS com tokens.** Cores como variáveis em `:root`, `[data-theme="dark"]` e `[data-contrast="high"]`. Os componentes usam só variáveis, então trocar de tema não exige mexer no HTML.
5. **Componentes.** Cabeçalho fixo, hero, carrossel (faixa com `transform`), cartões, abas, formulários, calculadora e rodapé, testando cada um no navegador.
6. **JavaScript (`main.js`).** Módulos: acessibilidade (salva preferências no `localStorage`), carrossel, glossário (abas + busca), calculadora, validação do contato, login e cadastro simulados (só nome e e-mail ficam no navegador; a senha nunca é salva).
7. **Sem "piscar" de tema.** Um script no `<head>` aplica as preferências salvas antes de a página aparecer.
8. **Imagens.** Logo e ilustrações em SVG: leves, nítidas em qualquer tela e sem problemas de direitos autorais, com texto alternativo.
9. **Acessibilidade (WCAG 2.2).** Abas e carrossel no padrão WAI-ARIA, foco visível, alvos de 44 px, `aria-live` nos resultados, `prefers-reduced-motion` e `prefers-color-scheme`.
10. **Testes.** Navegador automatizado (Chromium): carrossel, abas, busca, cálculo, validações, persistência de tema, login e ausência de rolagem horizontal no celular (390 px). Navegação só pelo teclado.
11. **Versionamento e publicação.** Git com commits pequenos e GitHub Pages.

### Fórmula da calculadora

```
VF = P · (1 + i)^n  +  A · [ ((1 + i)^n − 1) / i ]
```

`P` = valor inicial · `A` = aporte mensal · `i` = taxa ao mês · `n` = meses

Exemplo: R$ 100 + R$ 50/mês, 1% ao mês, 24 meses → **R$ 1.475,65** (R$ 1.300,00 guardados + R$ 175,65 de juros).

## 🎨 Paletas e contraste

| Função | Claro | Escuro | Alto contraste |
|---|---|---|---|
| Fundo | `#F4F8FC` | `#0A1422` | `#000000` |
| Superfície | `#FFFFFF` | `#122036` | `#000000` |
| Texto | `#0B1F33` | `#EAF1F8` | `#FFFFFF` |
| Primária (azul) | `#0B3C5D` | `#8CCBFF` | `#FFEB3B` |
| Acento (verde) | `#0B7A4B` | `#4FD69C` | `#00FF9C` |
| Destaque (dourado) | `#F5B700` | `#FFD25A` | `#FFEB3B` |

Todas as combinações de texto e fundo passam no nível **AA** da WCAG (a maioria no AAA). Rode `python3 contraste.py` para ver a tabela completa.

## ♿ Acessibilidade

- Navegação completa por teclado (abas com setas, carrossel com ← →, Esc fecha o painel)
- Foco visível em todos os elementos interativos
- Texto alternativo em todas as imagens
- Carrossel com botão de pausa, que para ao focar ou passar o mouse
- Formulários com rótulos e erros anunciados por leitores de tela
- Respeita `prefers-reduced-motion` e `prefers-color-scheme`
- Ampliação de fonte até 160% sem quebrar o layout

## 🔀 Versionamento (Git)

```bash
git init
git add .
git commit -m "feat: estrutura inicial HTML e paletas de cores"
git commit -m "feat: carrossel acessível"
git commit -m "feat: glossário com abas e pesquisa"
git commit -m "feat: calculadora de juros compostos"
git commit -m "feat: painel de acessibilidade e modo escuro"
git commit -m "feat: login e formulário de contato"
git branch -M main
git remote add origin https://github.com/brennorobson2008-svg/Interfaces-Cofrinho.git
git push -u origin main
```

> Faça commits pequenos a cada etapa, para o histórico mostrar a evolução do projeto.

## 🌐 Publicação (GitHub Pages)

1. No repositório, abra **Settings → Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, branch `main`, pasta `/(root)`, e clique em **Save**.
3. Em 1 a 2 minutos o link do site aparece na própria página.

## 🤖 IA utilizada

Este projeto contou com a ajuda do **Claude (Anthropic)** na construção do código, do script de contraste e da documentação, e do **Gemini (Google)** como apoio de consulta. As decisões de tema, público, cores e recursos foram do autor.

## 📚 Referências

- W3C. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- W3C WAI. [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- Nielsen Norman Group. [10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)
- WebAIM. [Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [MDN Web Docs](https://developer.mozilla.org/)
- [W3Schools](https://www.w3schools.com/)
- Aulas da disciplina de Desenvolvimento de Interfaces

## 👤 Autor

**Brenno Robson Ferreira de Araújo** — RA: 22600946
Desenvolvimento de Interfaces 2/2026 · Prof. Dr. Felipe Batista da Silva
