// Dá zoom de página (só na aba, só enquanto ela mostra o PDF) em todo PDF aberto no Chrome.
// Motivo: o leitor do Chrome do usuário ignora #zoom=... e #view=FitH na URL.
// O leitor mostra "zoom do leitor x zoom da página": PDF a 100% com página em 1.89 aparece como 189%.
// Mudar este número muda o zoom exibido (1.89 = 189%).
const FATOR = 1.89;

// v1.1: o Chrome desfazia o zoom (balão voltava a 110%, "Redefinir" cinza) quando o leitor
// terminava de carregar. Agora reaplica em vários momentos e registra no console do service worker.
async function aplicar(tabId, origem) {
  try {
    await chrome.tabs.setZoomSettings(tabId, { mode: "automatic", scope: "per-tab" });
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

// O Chrome também reseta o zoom por aba quando ela muda de zoom por conta própria:
// se numa aba de PDF o zoom voltar ao padrão, reaplica.
chrome.tabs.onZoomChange.addListener(async ({ tabId, newZoomFactor }) => {
  if (Math.abs(newZoomFactor - FATOR) < 0.001) return;
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  if (tab && /\.pdf(\?|$)/i.test(tab.url || "")) aplicar(tabId, "zoomChange");
});
