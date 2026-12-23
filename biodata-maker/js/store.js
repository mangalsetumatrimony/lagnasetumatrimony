/* Application state & persistence
 * - Text draft persists in localStorage (key: CONFIG.STORAGE_KEY)
 * - Photos persist in IndexedDB so page reloads keep uploaded photos intact
 */
window.Bio = window.Bio || {};

const { STORAGE_KEY, PUBLISH_KEY, LANG_KEY, IDB_NAME, IDB_STORE, DEFAULT_LANG } = window.Bio.CONFIG;

let initialLang = DEFAULT_LANG;
try {
  const savedLang = parseInt(localStorage.getItem(LANG_KEY), 10);
  if ([0, 1, 2].includes(savedLang)) initialLang = savedLang;
} catch {
  initialLang = DEFAULT_LANG;
}

let initialData = {};
try {
  initialData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch {
  initialData = {};
}

let initialPub = { id: '', url: '', ownerToken: '' };
try {
  initialPub = JSON.parse(localStorage.getItem(PUBLISH_KEY)) || { id: '', url: '', ownerToken: '' };
} catch {
  initialPub = { id: '', url: '', ownerToken: '' };
}

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

window.Bio.store = {
  lang: initialLang,
  step: -2, // -2: landing home, -1: biodata language screen, 0..5: wizard steps, 6: preview
  data: initialData,
  photos: {},
  publishedId: initialPub.id || '',
  ownerToken: initialPub.ownerToken || '',
  link: initialPub.url || '',
  shared: false,

  setLang(langIndex) {
    if ([0, 1, 2].includes(langIndex)) {
      this.lang = langIndex;
      try {
        localStorage.setItem(LANG_KEY, String(langIndex));
      } catch {
        /* ignore */
      }
    }
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      /* Ignore storage quota errors */
    }
  },

  setPublished(id, url, ownerToken = '') {
    this.publishedId = id;
    this.link = url;
    this.ownerToken = ownerToken;
    try {
      localStorage.setItem(PUBLISH_KEY, JSON.stringify({ id, url, ownerToken }));
    } catch {
      /* ignore */
    }
  },

  clearPublished() {
    this.publishedId = '';
    this.link = '';
    this.ownerToken = '';
    try {
      localStorage.removeItem(PUBLISH_KEY);
    } catch {
      /* ignore */
    }
  },

  clearAll() {
    this.data = {};
    this.photos = {};
    this.clearPublished();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    return openPhotoDB()
      .then(db => new Promise(resolve => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      }))
      .catch(() => {});
  },

  list(key) {
    return (this.data.x ||= {})[key] ||= [];
  },

  addItem(key) {
    const item = { id: 's' + Date.now(), a: '', b: '' };
    this.list(key).push(item);
    this.save();
    return item;
  },

  removeItem(key, index) {
    const [removed] = this.list(key).splice(index, 1);
    if (removed) {
      delete this.photos[removed.id];
      this.deletePhoto(removed.id);
    }
    this.save();
  },

  setPhoto(key, dataUrl) {
    this.photos[key] = dataUrl;
    if (this.shared) return;
    openPhotoDB()
      .then(db => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(dataUrl, key);
      })
      .catch(() => { /* fallback to in-memory only */ });
  },

  deletePhoto(key) {
    if (this.shared) return;
    openPhotoDB()
      .then(db => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).delete(key);
      })
      .catch(() => { /* ignore */ });
  },

  loadPhotos() {
    return openPhotoDB()
      .then(db => new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const store = tx.objectStore(IDB_STORE);
        const req = store.openCursor();
        req.onsuccess = e => {
          const cursor = e.target.result;
          if (cursor) {
            this.photos[cursor.key] = cursor.value;
            cursor.continue();
          } else {
            resolve(this.photos);
          }
        };
        req.onerror = () => reject(req.error);
      }))
      .catch(() => this.photos);
  },

  getExtraPhotoIds() {
    if (!Array.isArray(this.data.extraPhotos)) {
      this.data.extraPhotos = [];
    }
    return this.data.extraPhotos;
  },

  addExtraPhotoSlot() {
    const id = 'mx_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    this.getExtraPhotoIds().push(id);
    this.save();
    return id;
  },

  removeExtraPhotoSlot(id) {
    this.data.extraPhotos = this.getExtraPhotoIds().filter(x => x !== id);
    delete this.photos[id];
    this.deletePhoto(id);
    this.save();
  },

  getMainPhotos() {
    const required = [1, 2, 3, 4].map(n => this.photos['me' + n]);
    const extras = this.getExtraPhotoIds().map(id => this.photos[id]);
    return [...required, ...extras].filter(Boolean);
  },
};
