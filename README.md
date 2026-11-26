# Partitura sem tablatura

Página que tira a tablatura de um PDF de partitura + tab e devolve um PDF só com a partitura (cifras, números de compasso e textos continuam).

**Usar:** https://rsilveirafh.github.io/partitura-sem-tab/

Tudo roda no navegador: o PDF não é enviado para lugar nenhum.

## A ideia

A página não tenta entender a música: trata cada página do PDF como **imagem** e procura um padrão geométrico. Em partitura com tab, todo sistema tem o mesmo formato:

```
   Gm7              C7            ← cifras, nº do compasso, textos
 ═════════════════════════════    ┐
 ═════════════════════════════    │ pauta: 5 linhas, pouco espaço entre elas
 ═════════════════════════════    │
 ═════════════════════════════    │
 ═════════════════════════════    ┘
        ♪ (notas graves)          ← linhas suplementares
 ─────────────0───────2───────    ┐
 ───────3─────────────────────    │ tab: 4 a 8 linhas,
 ─────────────────────────────    │ mais espaçadas
 ...                              ┘
```

Basta achar as linhas horizontais longas e separar os dois tipos: **pauta** (grupo de 5 linhas) e **tab** (o grupo logo abaixo, com linhas mais espaçadas). Achados os dois, a página guarda tudo de cima até pouco antes da tab e descarta o resto.

## Passo a passo (tudo em `index.html`)

1. **Desenhar a página.** O [pdf.js](https://mozilla.github.io/pdf.js/) desenha cada página em 300 dpi num `<canvas>` (2480 × 3508 px em A4), e `cinza()` converte cada pixel para um tom de 0 (preto) a 255 (branco).

2. **Achar as linhas** (`pautas()`). Para cada linha de pixels, conta quantos são escuros. Se mais da metade da largura é escura, é linha de pauta ou de tab (texto e notas nunca ocupam meia página na horizontal). Depois:
   - linhas de pixels vizinhas viram uma só (cada linha desenhada tem 2 ou 3 px de espessura);
   - linha com mais de 4 px é descartada (é feixe de notas, não linha de pauta);
   - linhas a menos de 40 px uma da outra entram no mesmo grupo.

   Resultado: `[[1456,1474,1493,1512,1531], [1602,1630,…,1770], …]`, a altura de cada linha, agrupada.

3. **Separar pauta de tab** (`recortarPagina()`). Os grupos são lidos aos pares. O par é "pauta + tab" quando:
   - o primeiro tem 5 linhas;
   - o segundo tem de 4 a 8 (baixo, cavaquinho, violão de 6 e 7 cordas);
   - o espaço entre as linhas do segundo é pelo menos 15% maior que o da pauta;
   - os dois estão perto um do outro.

4. **Cortar a faixa** (`cortar()`). Do fim da tab anterior até meia entrelinha acima da primeira linha da tab atual. Essa folga guarda as notas graves com linha suplementar e deixa de fora os números de cima da tab. O branco em volta da faixa é aparado.

5. **Remontar** (`montar()`). As faixas são empilhadas em folhas A4 novas, com espaço fixo entre elas. A linha do topo da primeira página se repete em todas, a numeração é refeita, e o [jsPDF](https://github.com/parallax/jsPDF) gera o PDF.

## Problemas resolvidos no caminho

- **O último sistema sumia.** O fim da música costuma ser um sistema curto, de 1 compasso, que não ocupa meia página. Por isso há uma segunda busca só abaixo do último sistema encontrado, que aceita linhas mais curtas se forem um traço contínuo de pelo menos 120 px. Essa regra não vale para a página toda porque feixes de notas também são traços contínuos.
- **Algumas tabs não eram achadas.** O pdf.js desenha as linhas com suavização: em vez de 1 pixel preto, 2 pixels cinza (128 a 180). O limite de "escuro" para achar linhas passou de 128 para 180. A marca d'água clara fica acima de 200 e continua ignorada.
- **Sobravam tracinhos à esquerda.** É a chave `[` que une pauta e tab: ao cortar a tab, sobram a haste e a curva. A limpeza pinta de branco a faixa à esquerda da pauta, abaixo dela, e a curva da chave do sistema anterior no alto de cada faixa. Como o primeiro sistema costuma ser recuado, a posição usada é a do sistema anterior (`esqAnt`), não a do atual.
- **Marca d'água esticando as faixas.** Para aparar o branco, só conta tinta mais escura que 170.

## Limites

- O resultado é imagem em 300 dpi: imprime bem, mas o texto não é selecionável.
- Testado até agora com transcrições de violão de 7 cordas exportadas por um mesmo programa. PDFs de outras origens podem ter espaçamento, recuo ou chave diferentes. Se algum sair errado, abra uma issue.
- Página sem tab entra sem mudança, com um aviso.

## Teste em lote

Para conferir vários PDFs de uma vez (precisa de Node e Google Chrome):

```
cd teste && npm install && cd ..
node teste/lote.js <pasta com PDFs> <pasta de saída>
```

Cada PDF gera `<nome>-so-partitura.pdf` na pasta de saída, e o terminal mostra quantos sistemas foram achados e os avisos.
