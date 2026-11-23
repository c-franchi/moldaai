# Forminha Safari Baby Moderno — 23/11/2026

## Fonte e decisão geométrica

Referência: `caixinha brigadeiro.svg`, enviado pelo proprietário, exportado do Canva. A folha contém réguas e duas cópias de um desenho raster embutido de quatro lados iguais. Transformação da imagem original: escala X 0,652165, escala Y 0,652985 em folha A4 paisagem, viewBox 842,25 × 595,499986. A base de aproximadamente 170 pixels resulta em 39,10 × 39,15 mm.

A foto montada e a orientação explícita do proprietário prevalecem sobre os quatro lados iguais do arquivo: duas faces opostas com recorte semelhante a patinha; duas opostas arredondadas. Perfis reconstruídos em curvas quadráticas amostradas, sem réguas ou arte achatada do arquivo. Não é um traçado vetorial original recuperado: o contorno recebido era raster. A altura adotada das paredes é aproximadamente 35,2 mm. Requer prova física antes da aprovação comercial.

## Implementação

- `public/studio-safari-forminha.mjs`: geometria, vinco, corte único e arte Safari em camadas vetoriais independentes. Quatro máscaras de face com orientação de 0/90/180/270 graus. Base preservada. Reutiliza validação, seleção, camadas, cópia, replicação, salvamento e PDF existentes.
- `server/studio-safari-preset.mjs`: cadastra uma única vez ao abrir a biblioteca administrativa, com classificação For­minha de brigadeiro e tema Safari Baby Moderno. Não atualiza registros existentes, não restaura arquivados ou excluídos e não cria produto no checkout.
- `server/studio-api.mjs`: integração do cadastro na biblioteca autenticada existente.
- `tests/studio-safari-forminha.test.mjs`: quatro testes do novo modelo.

## Validação

`npm test`: 180 testes aprovados, zero falhas. Verificados: quatro faces e perfis alternados, base, quatro vincos e corte único; orientação na replicação e edição independente; validação após serialização/reabertura; novo tema sem arte mantendo faces; diagramação A4 em 1:1 com pelo menos duas peças; miniatura e PDF vetoriais sem download externo; preservação de cadastro preexistente.

A suíte também cobre os recursos anteriores de moldes e afiliados. A fonte vigente da versão 108 foi recomposta a partir da árvore já sincronizada no GitHub, após identificar que o checkout restaurado localmente estava na 106. Nenhuma funcionalidade da 108 foi descartada.

Validação física de impressão, corte e montagem: pendente do proprietário. A forma da foto foi usada como referência, não como garantia de encaixe físico.
