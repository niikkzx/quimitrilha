# QUIMITRILHA

**Cada reação é um passo rumo à vitória.**

Site estático completo para acompanhar as 40 cartas oficiais do jogo. Inclui respostas sob revelação, explicações, resoluções com unidades, 17 explorações científicas, busca, filtros, Modo Jogo, temas, tabela periódica de 118 elementos, glossário, preferências locais e central de QR Codes. Não exige cadastro, servidor, serviços pagos nem instalação de pacotes JavaScript.

## Publicar no GitHub

1. Crie um repositório público chamado `quimitrilha`, com branch principal `main`.
2. Envie **todo o conteúdo desta pasta**, incluindo `.github/workflows/pages.yml`. Não envie o ZIP sem extrair. O arquivo `package.json` deve ficar na raiz do repositório.
3. Em **Settings → Pages → Build and deployment → Source**, selecione **GitHub Actions**.
4. Abra **Actions → Publicar QUIMITRILHA no GitHub Pages → Run workflow**. O fluxo também roda nos próximos pushes para `main`.
5. O fluxo confere as cartas e os cálculos, descobre a URL real do Pages, gera e decodifica os 40 QR Codes, gera os PDFs e publica. Depois verifica os 40 endereços públicos.

O endereço será o que o GitHub informar, normalmente `https://SEU-USUARIO.github.io/quimitrilha/`. Um domínio personalizado configurado no Pages também é respeitado. Todos os recursos e rotas funcionam em subpastas.

**Antes de imprimir:** abra a central `/qrcodes/` da hospedagem escolhida. Ela oferece os PDFs e os arquivos correspondentes àquele domínio. Se trocar de hospedagem depois, mantenha o endereço dos QR Codes antigos funcionando ou reimprima os versos. Um QR Code impresso não troca de URL sozinho.

Documentação: [GitHub Pages com workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Executar e desenvolver

Requer Node.js 20 ou superior:

```sh
npm test
npm run check
npm run build
python3 -m http.server 8000 --directory dist
```

Abra `http://localhost:8000`. O site precisa ser servido por HTTP; abrir `index.html` como `file://` não permite carregar o banco de cartas em navegadores comuns. Não é preciso `npm install`.

## Gerar novos versos para um endereço definitivo

Requer Python 3.12 ou superior. Em um ambiente virtual:

```sh
python -m venv .venv
.venv/bin/python -m pip install -r requirements-print.txt
.venv/bin/python scripts/configure_base.py https://SEU-DOMINIO-PUBLICO/
npm run build
npm run check:release
```

No Windows, use `.venv\Scripts\python` em lugar de `.venv/bin/python`.

O comando só aceita URLs HTTPS públicas e rejeita localhost, IPs, domínios reservados e túneis conhecidos. A decodificação real dos 40 códigos é obrigatória. Os arquivos são gravados em `site/downloads/` e copiados para `dist/downloads/` pelo build.

- `quimitrilha_versos_A4.pdf`: 01, 02, 03, 04… na ordem das frentes, para recortar e colar separadamente.
- `quimitrilha_versos_duplex_A4.pdf`: colunas espelhadas 02, 01, 04, 03… para imprimir no verso das folhas originais, com virada na borda longa.
- `quimitrilha_40_qrcodes.zip`: 40 SVGs, 40 PNGs e CSV dos destinos.
- `validacao_qrcodes.json`: associação entre número, URL e resultado da decodificação.

Ambos os PDFs têm 4 páginas A4, com 2 colunas × 5 linhas, cartas de **100 × 57 mm**, sem intervalo. Margens externas: 5 mm nas laterais e 6 mm em cima e embaixo. Não há tracejados. Os códigos têm 4 módulos de área branca e correção de erros Q. As linhas de contorno são contínuas.

Imprima em **A4 retrato, tamanho real (100%)**, sem ajuste à página e sem cabeçalho/rodapé do navegador. A alimentação e o registro da impressora podem deslocar o verso; faça uma prova com uma folha antes das demais.

## Preservação das cartas impressas

`source/quimitrilha_frentes_final.pdf` é o PDF original, preservado. `source/especificacoes.txt` é o documento fornecido pelo autor. `site/data/source-manifest.json` guarda o hash SHA-256 do PDF, a geometria das folhas e as 40 frentes transcritas. Os campos `id`, `difficulty`, `category`, `question` e `options` são conferidos em cada build de lançamento; alterá-los causa falha de validação.

As 40 perguntas e 160 alternativas foram comparadas com recortes individuais do PDF; apenas os espaços de diagramação foram normalizados. Os gabaritos vieram do documento oficial e os cálculos foram revisados. Não reimporte ou edite as frentes para ajustar a aparência: o layout é independente do conteúdo.

## Estrutura

```text
site/
  index.html                 Modelo único das páginas
  assets/app.js              Início, catálogo, cartas, Modo Jogo e guia
  assets/labs.js             Componentes científicos interativos
  assets/chemistry.js        Cálculos e modelos puros
  assets/resources.js        Tabela periódica e glossário
  assets/qr.js               Geração local, exportação e impressão
  assets/vendor/             Gerador QR com licença incluída
  assets/fonts/              Inter e Space Grotesk locais
  data/cards.json            Banco oficial das 40 cartas
  data/source-manifest.json  Integridade das frentes e endereço público
  downloads/                PDFs e códigos prontos
scripts/                     Build, validação, impressão e publicação
tests/                       Verificações científicas e de QR
source/                      Materiais originais e fontes para o PDF
```

O build usa um único modelo e gera documentos nas 40 rotas `/carta/01/` a `/carta/40/`. A lógica de cada carta é compartilhada. Isso permite acesso direto, atualização do navegador e QR Codes em hospedagens estáticas, sem redirecionamento de SPA nem configuração de servidor.

## Conteúdo e limites dos modelos

As fórmulas usam texto Unicode real, índices e unidades legíveis, inclusive nos leitores de tela. Não dependem de carregamento de KaTeX nem de fontes externas. Os simuladores explicam suas aproximações e oferecem links de apoio ao OpenStax Chemistry 2e. Os gráficos são SVG; não há vídeos fingindo interatividade.

O modelo de Bohr é esquemático. A escala de pH usa aproximação ideal a 25 °C. O gás da Lei de Boyle mantém quantidade e temperatura constantes. O equilíbrio resolve numericamente Qₚ = Kₚ para um sistema ilustrativo declarado. A reação H₂/O₂ conserva átomos e trabalha com quantidades inteiras em mol. A filtração não representa purificação microbiológica. A estrutura de metano é uma projeção do tetraedro. Todos os modelos podem ser pausados; `prefers-reduced-motion` é respeitado.

As regras de pontuação e movimentação do tabuleiro não constam no material recebido. A página Como jogar explica a consulta digital e remete ao regulamento físico, sem inventar regras para o jogo já impresso.

O progresso e as preferências usam `localStorage`. O site não coleta contas nem instala analytics. Não há sincronização entre aparelhos. A hospedagem pode manter logs de acesso. O Modo Jogo evita spoilers acidentais; não impede que alguém abra manualmente outra URL.

## Conferências adicionais

```sh
# Também requer PyMuPDF para rasterizar os PDFs:
python -m pip install pymupdf
python scripts/validate_pdf.py
python scripts/validate_live.py --base-url https://SEU-DOMINIO-PUBLICO/
```

`validate_pdf.py` decodifica os 80 códigos a partir da imagem dos dois PDFs finais, verifica A4, identificação e ordem. `validate_live.py` compara os dados públicos com a fonte e testa as 40 rotas sem sessão de login.

## Licenças de terceiros

Fontes Inter e Space Grotesk: avisos em `site/assets/fonts/LICENSE.txt`. Gerador QR de Kazuhiko Arase: MIT, com aviso em `site/assets/vendor/LICENSE.txt`. Conteúdo e marca QUIMITRILHA pertencem aos responsáveis pelo projeto. Links OpenStax e IUPAC são referências de apoio; não implicam endosso.
