// Guarda o zoom escolhido (em %) em chrome.storage.sync; o background.js lê esse valor.
const PADRAO = 189;
const campo = document.getElementById("pct");
const msg = document.getElementById("msg");

chrome.storage.sync.get({ pct: PADRAO }).then(({ pct }) => { campo.value = pct; });

document.getElementById("salvar").addEventListener("click", async () => {
  const pct = Math.round(Number(campo.value));
  if (!(pct >= 25 && pct <= 500)) {
    msg.style.color = "#b00020";
    msg.textContent = "Use um valor entre 25 e 500.";
    return;
  }
  await chrome.storage.sync.set({ pct });
  campo.value = pct;
  msg.style.color = "#0a7d2c";
  msg.textContent = "Salvo.";
  setTimeout(() => (msg.textContent = ""), 2000);
});
