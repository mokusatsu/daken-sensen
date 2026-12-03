"use strict";

const BattleHistory = (() => {
  let database;

  function open() {
    database ??= new Promise((resolve, reject) => {
      const request = indexedDB.open("typing-war.battle-history", 1);
      request.onupgradeneeded = () => {
        const store = request.result.createObjectStore("battles", {keyPath: "id"});
        store.createIndex("playerId", "playerId");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return database;
  }

  async function transact(mode, action) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction("battles", mode);
      const request = action(transaction.objectStore("battles"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
    });
  }

  return {
    save: entry => transact("readwrite", store => store.put(entry)),
    list: playerId => transact("readonly", store => store.index("playerId").getAll(playerId)),
  };
})();
