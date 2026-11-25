# Encaixe de peças no A4 — 25/11/2026

Diagnóstico: o distribuidor existente considera caixas retangulares e giros ortogonais, desperdiçando os vazios de contornos côncavos como a forminha em cruz.

## Alterações

- `public/studio-nesting.mjs`: encaixe compartilhado para documentos A4 com um contorno poligonal de corte. Não depende de tema, nome ou ID. Pesquisa giros de 5 em 5 graus, grades e fileiras intercaladas, nas duas orientações. Não reduz escala. Máscara conservadora de 1 mm inclui interior, bordas, meia diagonal da célula, metade do espaço de corte para cada peça e espessura do traço. Elementos adicionais livres também ocupam espaço. Casos não suportados usam o distribuidor retangular existente.
- `public/studio-imposition.mjs`: escolhe o melhor resultado entre grade antiga e encaixe por contorno.
- `public/studio.js`: prévia usa a transformação completa de cada peça, remove apenas fundo da folha e guias/medições/seleções de edição. Mostra capacidade atualizada ao alterar margem, espaço ou quantidade.
- `server/studio-imposition.mjs`: PDF com as mesmas posições/ângulos da prévia. Mantém quadrado de calibração de 10 mm em um canto livre verificado, sem reservar uma faixa inteira nos encaixes por contorno. O texto de calibração fica no mesmo espaço livre. No método antigo, preserva rodapé existente.
- `server/studio-pdf.mjs`: elimina fundo opaco da página ao gerar peças encaixadas; fundos das faces e arte permanecem, permitindo aproveitar vazios sem encobrir peças vizinhas.
- `tests/studio-nesting.test.mjs`: testes independentes dos segmentos reais de corte, margens, espaço, calibração, quantidade, preservação, novos modelos e paginação PDF.
- `tests/studio-library.test.mjs`: atualiza teste antigo de imagem excessiva para o limite de 3 MiB já existente na versão 112. A implementação de miniaturas não foi alterada.

## Resultado geométrico

Molde de referência: seis peças por A4 paisagem, margem de 5 mm, espaço de 2 mm, escala 100%. Com margem de 10 mm, quatro peças. Quantidade quatro imprime quatro na primeira folha; quantidade sete gera duas folhas, seis + uma. Alterar medidas ou adicionar elementos pode mudar a capacidade; não se força seis reduzindo ou sobrepondo peças.

Teste de distância mínima entre todos os pares de contornos reais, calculado por distância entre segmentos e teste de interseção/contensão, confirma pelo menos 2 mm. Todas as peças permanecem dentro das margens. Quadrado e legenda de calibração não cruzam cortes. PDF gerado e renderizado para inspeção, com seis peças visíveis completas, sem oclusão por fundo branco.

Impressão física e precisão do alimentador da impressora permanecem sujeitas à conferência do quadrado de 10 mm pelo usuário. Nenhum documento do usuário, geometria, arte, autorização ou pagamento é migrado ou substituído.
