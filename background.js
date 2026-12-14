// Dá zoom de página (só na aba, só enquanto ela mostra o PDF) em todo PDF aberto no Chrome.
// Motivo: o leitor do Chrome do usuário ignora #zoom=... e #view=FitH na URL.
// O leitor mostra "zoom do leitor x zoom da página": PDF a 100% com página em 1.89 aparece como 189%.
// O percentual é escolhido na página de opções da extensão (padrão 189).
const PADRAO_PCT = 189; // v1.3: o valor agora vem da página de opções (chrome.storage.sync)
async function lerFator() {
  const { pct } = await chrome.storage.sync.get({ pct: PADRAO_PCT });
  return pct / 100;
}

// v1.1: o Chrome desfazia o zoom (balão voltava a 110%, "Redefinir" cinza) quando o leitor
// terminava de carregar. Agora reaplica em vários momentos e registra no console do service worker.
async function aplicar(tabId, origem) {
  try {
    await chrome.tabs.setZoomSettings(tabId, { mode: "automatic", scope: "per-tab" });
    const FATOR = await lerFator();
    const antes = await chrome.tabs.getZoom(tabId);
    if (Math.abs(antes - FATOR) > 0.001) await chrome.tabs.setZoom(tabId, FATOR);
    const depois = await chrome.tabs.getZoom(tabId);
    console.log(`pdf-zoom [${origem}] tab ${tabId}: ${antes} -> ${depois}`);
  } catch (e) {
    console.warn(`pdf-zoom [${origem}] tab ${tabId}:`, e.message);
  }
}

function aoNavegar(origem) {
  return (d) => {
    if (d.frameId !== 0) return;
    aplicar(d.tabId, origem);
    // reaplica depois de um instante, caso o leitor reponha o zoom ao terminar de carregar
    setTimeout(() => aplicar(d.tabId, origem + "+400ms"), 400);
    setTimeout(() => aplicar(d.tabId, origem + "+1500ms"), 1500);
  };
}

const filtro = {
  url: [
    { schemes: ["file"], pathSuffix: ".pdf" },
    { schemes: ["http", "https"], pathSuffix: ".pdf" }
  ]
};
chrome.webNavigation.onCommitted.addListener(aoNavegar("committed"), filtro);
chrome.webNavigation.onDOMContentLoaded.addListener(aoNavegar("dom"), filtro);
chrome.webNavigation.onCompleted.addListener(aoNavegar("completed"), filtro);
// v1.2: removido o listener tabs.onZoomChange (devolvia a aba a 189% quando o usuário mudava o zoom).
