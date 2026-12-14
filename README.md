# PDF Zoom

Extensão do Chrome que abre todo PDF com zoom fixo (por padrão 189%), sem mexer no zoom dos outros sites.

## Por que existe

No Chrome, o leitor de PDF não tem zoom padrão configurável, e em alguns computadores ele ignora os parâmetros de URL como `#zoom=189` e `#view=FitH`. A extensão aplica o zoom de página só na aba que está mostrando o PDF (`chrome.tabs.setZoom` com escopo por aba) e o desfaz sozinha quando a aba vai para outra página.

## Instalação

1. Baixe esta pasta (Code → Download ZIP) e descompacte.
2. Abra `chrome://extensions` e ligue o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e escolha a pasta.
4. Nos detalhes da extensão, ligue **Permitir acesso a URLs de arquivo** (necessário para PDFs locais).

## Mudar o zoom

Em `chrome://extensions`, abra os **Detalhes** da extensão → **Opções da extensão**, digite o percentual (padrão 189) e clique em Salvar. Vale para os próximos PDFs que você abrir.

O Chrome mostra o zoom do leitor somado ao zoom de página: com a página em 110% (padrão do navegador), um PDF a 100% aparece como 110%. O valor das opções é o zoom de página aplicado à aba, então o número exibido no leitor depende também do zoom de página que você já usa; ajuste olhando o resultado.

## Limitações

- A barra de ferramentas do leitor também aumenta, porque o zoom é da aba inteira.
- Vale para URLs que terminam em `.pdf` (arquivos locais, `http` e `https`). PDFs servidos sem essa extensão na URL não são pegos.
- O zoom é aplicado na abertura do PDF (e reaplicado por ~1,5 s enquanto ele carrega); depois disso, o que você ajustar manualmente fica.

## Licença

MIT
