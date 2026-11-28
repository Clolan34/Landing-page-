// The page works from a local folder, a project subdirectory or a static host.
const tabBar = document.querySelector(".tabs");
const tabs = Array.from(tabBar.querySelectorAll("button"));
function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
}
tabBar.setAttribute("role", "tablist");
tabBar.hidden = false;
tabs.forEach((tab, index) => {
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  tab.setAttribute("role", "tab");
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const next = { ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectTab(tabs[next]);
    tabs[next].focus();
  });
});
selectTab(tabs[0]);

const config = window.FORMA_CONFIG || {};
const phone = String(config.whatsappNumber || "").trim();
const hasContact = /^[1-9]\d{6,14}$/.test(phone);
const dialog = document.querySelector("#enquiry");
const form = document.querySelector("#enquiry-form");
const subject = document.querySelector("#subject");
const message = document.querySelector("#message");
const draft = document.querySelector("#draft");
const draftPanel = document.querySelector("#draft-panel");
const handoff = document.querySelector("#handoff");
const feedback = document.querySelector("#feedback");
document.querySelector("#contact-hint").textContent = hasContact
  ? "Write your question, then review it before opening WhatsApp."
  : "Try the enquiry form and copy your draft. This demo has no connected studio number.";
function showEditor() {
  draftPanel.hidden = true;
  form.hidden = false;
  feedback.textContent = "";
}
document.querySelectorAll("[data-enquire]").forEach(button => {
  button.addEventListener("click", () => {
    showEditor();
    if (button.dataset.topic) subject.value = button.dataset.topic;
    dialog.showModal();
    message.focus();
  });
});
message.addEventListener("input", () => message.setCustomValidity(""));
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!message.value.trim()) {
    message.setCustomValidity("Please enter a question.");
    message.reportValidity();
    return;
  }
  draft.value = "Hello " + (config.businessName || "studio") + ",\n\nI’m interested in " +
    (config.productName || "your product") + ".\nTopic: " + subject.value + "\n\n" + message.value.trim();
  if (hasContact) handoff.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(draft.value);
  handoff.hidden = !hasContact;
  form.hidden = true;
  draftPanel.hidden = false;
  draft.focus();
});
document.querySelector("#copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    feedback.textContent = "Enquiry copied.";
  } catch {
    draft.focus();
    draft.select();
    feedback.textContent = "Your enquiry is selected. Use your device’s Copy command.";
  }
});
document.querySelector("#edit").addEventListener("click", () => { showEditor(); message.focus(); });
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
