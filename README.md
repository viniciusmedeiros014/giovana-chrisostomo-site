# Site — Giovana Chrisóstomo · Psicóloga Online

Site estático de página única (HTML/CSS/JS puro, sem build). **Em construção:** ainda não publicado, com textos em aprovação e campos pendentes entre colchetes.

## Estrutura
| Arquivo | Para quê |
|---|---|
| `index.html` | Página única (textos da seção 6 das diretrizes, sem alterações) |
| `politica-de-privacidade.html` | LGPD |
| `404.html` | Página não encontrada |
| `design-system.html` | Vitrine dos tokens e componentes (não indexada) |
| `css/tokens.css` | **Cores, fontes, espaçamentos — troque a paleta só aqui** |
| `css/base.css`, `css/components.css` | Base e componentes |
| `js/main.js` | Menu mobile e borda do cabeçalho. Sem rastreamento |
| `tools/contraste.py` | Confere contraste da paleta e sincroniza cores fora do CSS |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, `assets/favicon.svg` | SEO técnico |

## Modelo receptivo (`modelo-receptivo/`)
Versão em avaliação, com ilustrações e SEO completo. Usa a mesma paleta de `css/tokens.css`. Todas as páginas estão com `noindex`, e os textos novos estão marcados com `COPY SUGERIDA` no HTML.

**Funil:** landing pages (topo) → site principal, institucional (meio) → WhatsApp (fundo). A landing page oferece o WhatsApp a quem já está pronto e leva os demais ao site.

| Página | Papel | Busca principal |
|---|---|---|
| `index.html` | Institucional: quem é a Giovana e como trabalha | psicóloga online |
| `terapia-para-idosos.html` | Landing page para idosos e suas famílias | terapia para idosos |
| `terapia-para-ansiedade.html` | Landing page para ansiedade e angústia | terapia para ansiedade |
| `terapia-para-tristeza-e-desanimo.html` | Landing page para tristeza e desânimo | terapia para tristeza |
| `terapia-para-relacionamentos.html` | Landing page para relações amorosas, familiares e de trabalho | terapia para relacionamentos |
| `terapia-para-luto.html` | Landing page para luto e perdas | terapia para luto |
| `terapia-para-autoconhecimento.html` | Landing page para questões sobre si | terapia para autoconhecimento |
| `psicologa-para-brasileiros-no-exterior.html` | Landing page para emigrantes e intercambistas adultos | psicóloga para brasileiros no exterior |
| `psicanalise-online.html` | Landing page para quem busca o método | psicanálise online |

- **Blocos iguais em todas as páginas:** apresentação da Giovana, dúvidas, fechamento e rodapé. Ao mudar um deles, mudar em todas as páginas. Nas landing pages variam só o último parágrafo da apresentação, a ordem das dúvidas e os temas da mensagem. O bloco `FAQPage` fica apenas na página inicial, porque as perguntas se repetem.
- **Mensagem pronta ("O que te traz aqui?"):** a pessoa marca os temas, acrescenta o que quiser e segue para o WhatsApp com o texto montado. As opções ficam no HTML de cada página; a montagem, em `main.js`. Nada é enviado nem guardado pelo site.
- **Marca:** logo, ícones e mosaicos em uso ficam em `assets/marca/`. O kit completo não está neste repositório.
  - **Logo:** compacta no topo, sozinha, e no rodapé, com "Psicóloga, CRP 02/35019" em texto. O CRP também está em "Sobre mim". Nunca sobre mosaico ou foto.
  - **Mosaico:** uma faixa por página, em Areia, depois da abertura. Canteiro é o padrão; Folhagem em luto e tristeza, Casario em relacionamentos, Travessia em brasileiros no exterior.
  - **Cores:** Barro conduz. Folha é a barra "Não é preciso ter tudo claro para começar", os marcadores de "Sobre mim" (as quatro peças da logo) e, nas ilustrações, poltronas, novelo, mala e plantas (`c-estofado`, `c-almofada`, `c-verde`). Luz só em lâmpadas, sol e janelas.
  - **Cantos:** 8 px em botões e campos, 14 px em blocos (`--canto` e `--canto-bloco`).
  - **Ilustrações:** sem pessoas desenhadas.
- **Demonstração de paletas:** `demonstracao/paletas.html` mostra a página inicial em Terracota, Verde, Figo e Tangerina, sem alterar o site. Apagar a pasta `demonstracao/` antes de publicar.
- **Telas:** celular até 640 px, tablet de 640 a 1024 px e computador acima disso; a partir de 1600 px tudo cresce junto. O celular deitado tem ajustes próprios. No celular, a página inicial tem um menu. As opções de "O que te traz aqui?" aparecem só no computador; no celular e no tablet fica a mensagem pronta.
- **Slideshow dos temas:** no celular e no tablet, "Como posso te ajudar" passa sozinho, um portal por vez, quando a animação termina, e dá a volta no fim. A quantidade de portais na tela é o `--por-vez` em `modelo-receptivo/style.css` (2, 3 ou 4). No computador, a galeria continua inteira.
- **Frases digitadas:** o convite depois dos temas e a frase final se escrevem na primeira vez que aparecem em cada visita à página.
- **Formação e experiência:** a faixa escura depois da apresentação é igual em todas as páginas.
- **Dúvidas:** todas começam fechadas, em todas as páginas.
- **Botão flutuante:** está sempre visível. No celular e no tablet, ele se recolhe ao ícone quando já existe outro botão de WhatsApp na tela.
- **Respiro:** os espaçamentos do modelo receptivo saem de cinco medidas no início de `modelo-receptivo/style.css` (`--r-junto`, `--r-texto`, `--r-grupo`, `--r-parte`, `--r-secao`). Para abrir ou fechar o site inteiro, basta mudar esses valores.
- **Textos curtos:** cada tema tem uma frase curta, e os detalhes ficam nas dúvidas. As respostas são as das diretrizes, com alguns acréscimos a aprovar. Ao mudar uma resposta em `index.html`, mudar também no bloco `FAQPage` do `<head>`.
- Em "Como posso te ajudar", os itens com página própria levam às landing pages. Ao criar uma nova, acrescentar o link `temas__link` no item correspondente e no rodapé.
- `main.js`: animação dos temas e balanço da luminária do rodapé (`MAXIMO` e `ATRITO` regulam o movimento). O ritmo da sequência está em `INTERVALO`.
- `fuso.js`: comparador de fuso. Calcula tudo no aparelho e coloca a cidade escolhida na mensagem do WhatsApp.
- Nas landing pages, a mensagem do WhatsApp diz de qual página a pessoa veio. Isso mostra o que traz contatos, sem rastreamento.

Para virar o site oficial: copiar os arquivos para a raiz, trocar `../` pelos caminhos locais, substituir `[dominio]`, remover o `noindex` e incluir as três landing pages no `sitemap.xml`. Se a paleta mudar, refazer as imagens `assets/og-*.jpg` e `assets/ilustracoes/porta-aberta.svg`, que têm cores fixas.

## Ver localmente
```bash
python3 -m http.server 8080
```
Abrir http://localhost:8080

## Como preencher pendências
- **Título do topo:** `index.html`, procure `[CITAÇÃO OU TÍTULO A DEFINIR]`. É o H1 da página, então pesa no Google — se possível, que dialogue com "psicóloga online" ou "psicanálise".
- **Foto:** salve em `assets/img/giovana.webp` (proporção 4:5, ~880×1100) e troque o bloco `.photo-placeholder` pelo `<img>` que está no comentário logo acima dele.
- **Logo:** substituir o texto em `.brand` e o `assets/favicon.svg`.
- **Paleta:** troque as 7 cores do bloco `PALETA` no topo de `css/tokens.css` (fundo, superfície, faixa alternada, texto, texto secundário, primária, texto sobre a primária). Hover, bordas, tons suaves, sombras e o bloco escuro são calculados sozinhos. Depois rode:
  ```bash
  python3 tools/contraste.py --aplicar
  ```
  Ele confere o contraste WCAG AA de cada combinação e atualiza `theme-color`, `site.webmanifest` e o favicon com as novas cores. Paleta inicial: Terracota clara.
- **Fontes:** `--font-display` (títulos, serifada) e `--font-body` (texto) em `css/tokens.css`.
- **Domínio:** substituir `[dominio]` em `index.html`, `politica-de-privacidade.html`, `robots.txt` e `sitemap.xml`.
- **Imagem de compartilhamento:** `assets/og-image.jpg` (1200×630) já criada, na paleta Terracota.
- **Instagram:** a clínica ainda não tem. O ícone está oculto em um comentário no rodapé de cada página de `modelo-receptivo/`; no lançamento, pôr o endereço e tirar as marcas de comentário.
- **Data:** `[data]` na política de privacidade (e `[ano]` no `index.html` da raiz, se essa versão for usada).

## Antes de publicar
- [ ] Nenhum `[...]` restante: `grep -rn "\[" --include=*.html .`
- [ ] Publicar com HTTPS, só os arquivos do site, sem `demonstracao/`, `tools/` e `design-system.html`
- [ ] Google Search Console: verificar domínio e enviar `sitemap.xml`
- [ ] Testar dados estruturados no Rich Results Test do Google
- [ ] Rodar Lighthouse (meta: 95+ em todas as categorias)
- [ ] Se algum dia incluir análise de visitas: só com banner de consentimento (LGPD)
