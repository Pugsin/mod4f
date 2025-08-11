if (typeof window !== 'undefined') {
  window.global = window;
  const { openDB } = require('idb');
  window.indexedDB = window.indexedDB || openDB;
}