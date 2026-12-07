// Pro Tab läuft höchstens eine Aktualisierung. Ereignisse während eines
// API-Aufrufs veranlassen einen weiteren Abgleich mit der aktuellen Auswahl.
const pendingTabs = new Map();

async function synchronizePane(tabId, state) {
  while (state.dirty && pendingTabs.get(tabId) === state) {
    state.dirty = false;
    const tab = await messenger.tabs.get(tabId);
    if (tab.type !== "mail") {
      return;
    }

    const mailTab = await messenger.mailTabs.get(tabId);
    const selection = await messenger.mailTabs.getSelectedMessages(tabId);
    const shouldShow = selection.messages.length > 0;
    if (pendingTabs.get(tabId) !== state) {
      return;
    }
    if (!state.dirty && mailTab.messagePaneVisible !== shouldShow) {
      await messenger.mailTabs.update(tabId, { messagePaneVisible: shouldShow });
    }
  }
}

function scheduleSync(tabId) {
  const running = pendingTabs.get(tabId);
  if (running) {
    running.dirty = true;
    return;
  }

  const state = { dirty: true };
  pendingTabs.set(tabId, state);
  synchronizePane(tabId, state).catch(error => {
    if (pendingTabs.get(tabId) === state) {
      console.warn("Lesebereich konnte nicht abgeglichen werden", tabId, error);
    }
  }).finally(() => {
    if (pendingTabs.get(tabId) === state) {
      pendingTabs.delete(tabId);
      if (state.dirty) {
        scheduleSync(tabId);
      }
    }
  });
}

messenger.mailTabs.onSelectedMessagesChanged.addListener(tab => scheduleSync(tab.id));
messenger.mailTabs.onDisplayedFolderChanged.addListener(tab => scheduleSync(tab.id));
messenger.tabs.onActivated.addListener(({ tabId }) => scheduleSync(tabId));
messenger.tabs.onCreated.addListener(tab => {
  if (tab.type === "mail") {
    scheduleSync(tab.id);
  }
});
messenger.tabs.onRemoved.addListener(tabId => pendingTabs.delete(tabId));

messenger.mailTabs.query({}).then(tabs => {
  for (const tab of tabs) {
    scheduleSync(tab.id);
  }
}).catch(error => console.warn("Mail-Tabs konnten nicht initialisiert werden", error));
