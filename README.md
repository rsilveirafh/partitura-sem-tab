# Partitura sem tablatura

Página que tira a tablatura de um PDF de partitura + tab e devolve um PDF só com a partitura (cifras, números de compasso e textos continuam).

**Usar:** https://rsilveirafh.github.io/partitura-sem-tab/

Tudo roda no navegador: o PDF não é enviado para lugar nenhum.

## Como funciona

1. Cada página é desenhada em 300 dpi com [pdf.js](https://mozilla.github.io/pdf.js/).
2. A página procura as pautas de 5 linhas e, logo abaixo, a tablatura (4 a 8 linhas, mais espaçadas).
3. Guarda só a faixa da partitura de cada sistema, limpa a sobra da chave à esquerda e remonta em A4 com [jsPDF](https://github.com/parallax/jsPDF).

O resultado é imagem em 300 dpi. Funciona melhor com PDFs exportados de Guitar Pro, TuxGuitar e MuseScore.

## Teste em lote

Para conferir vários PDFs de uma vez (precisa de Node e Google Chrome):

```
cd teste && npm install && cd ..
node teste/lote.js <pasta com PDFs> <pasta de saída>
```

Cada PDF gera `<nome>-so-partitura.pdf` na pasta de saída, e o terminal mostra quantos sistemas foram achados e os avisos.
