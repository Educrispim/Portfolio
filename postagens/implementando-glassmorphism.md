Para o design deste portfólio, decidi misturar a estética Frutiger Aero (com suas cores vibrantes, natureza e bolhas de ar) com a técnica moderna do glassmorphism, que simula vidro fosco.

O segredo no CSS está no uso da propriedade `backdrop-filter: blur(15px)`. Quando aplicada junto com um `background` de gradiente linear semi-transparente (usando RGBA com valores baixos de opacidade), o fundo da página é renderizado de forma desfocada por trás do elemento.

Além disso, para dar a sensação tátil de "vidro cortado", é essencial usar uma borda bem fina e translúcida (`border: 1px solid rgba(255, 255, 255, 0.5)`) e um `box-shadow` leve para destacar o container do fundo. O resultado é um layout limpo que interage lindamente com as bolhas animadas flutuando ao fundo.
