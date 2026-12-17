
// ==UserScript==
// @name         Ultimate Browser Control + Timer Accelerator
// @namespace    http://tampermonkey.net/
// @version      6.2
// @description  Auto-play videos, timer acceleration, persistent speed, IndexedDB tools, auto-confirm dialogs
// @match        *://*/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    /* SETTINGS */

    const MAX_STORAGE_MB = 3000;
    const STORAGE_KEY = "tm_indexeddb_disabled";
    const SPEED_KEY = "__speedAcceleratorRate";

    const UI_ID = '__accelerator_ui';
    const DB_UI_ID = '__indexeddb_controls';

    /* SAVED SPEED */

    let speed = parseFloat(localStorage.getItem(SPEED_KEY)) || 1;

    if (![1, 2, 4, 9].includes(speed)) speed = 1;

    const buttons = {};

    /* REAL CLOCK */

    const realDateNow = Date.now.bind(Date);

    let realStart = realDateNow();
    let fakeStart = realStart;

    function fakeNow() {
        return fakeStart + (realDateNow() - realStart) * speed;
    }

    /* HOOK DATE */

    const OriginalDate = Date;

    window.Date = new Proxy(OriginalDate, {
        construct(target, args) {
            if (args.length === 0) return new target(fakeNow());
            return new target(...args);
        },
        apply(target, thisArg, args) {
            return new target(fakeNow()).toString();
        }
    });

    window.Date.now = fakeNow;

    /* HOOK PERFORMANCE */

    try {
        const originalNow = performance.now.bind(performance);

        performance.now = function () {
            return originalNow() * speed;
        };
    } catch (e) {}

    /* HOOK TIMERS */

    const realSetTimeout = window.setTimeout;
    const realSetInterval = window.setInterval;

    window.setTimeout = function (fn, delay, ...args) {
        return realSetTimeout(fn, Math.max(1, Number(delay) / speed || 1), ...args);
    };

    window.setInterval = function (fn, delay, ...args) {
        return realSetInterval(fn, Math.max(1, Number(delay) / speed || 1), ...args);
    };

    /* REQUESTANIMATIONFRAME */

    const realRAF = window.requestAnimationFrame;

    window.requestAnimationFrame = function (callback) {
        return realRAF(function (time) {
            callback(time * speed);
        });
    };

    /* VIDEO SPEED */

    const registeredVideos = new WeakSet();

    function applyVideoSpeed() {
        document.querySelectorAll('video').forEach(video => {
            try {
                video.playbackRate = speed;
                video.defaultPlaybackRate = speed;

                video.muted = true;
                video.autoplay = true;
                video.playsInline = true;

                if (!registeredVideos.has(video)) {
                    registeredVideos.add(video);

                    video.addEventListener('loadedmetadata', () => {
                        video.playbackRate = speed;
                    });

                    video.addEventListener('play', () => {
                        if (video.playbackRate !== speed) {
                            video.playbackRate = speed;
                        }
                    });
                }

                const promise = video.play();
                if (promise) promise.catch(() => {});
            } catch (e) {}
        });
    }

    /* UPDATE BUTTONS */

    function updateButtons() {
        Object.keys(buttons).forEach(key => {
            const btn = buttons[key];

            if (!btn || !btn.isConnected) return;

            btn.style.background = '#1f2937';
            btn.style.border = '2px solid transparent';
            btn.style.transform = 'scale(1)';
        });

        if (buttons[speed] && buttons[speed].isConnected) {
            buttons[speed].style.background = '#00c896';
            buttons[speed].style.border = '2px solid white';
            buttons[speed].style.transform = 'scale(1.15)';
        }
    }

    /* SET SPEED */

    function setSpeed(newSpeed) {
        fakeStart = fakeNow();
        realStart = realDateNow();

        speed = newSpeed;

        localStorage.setItem(SPEED_KEY, speed);

        applyVideoSpeed();
        updateButtons();

        console.log('[Accelerator]', speed + 'x');
    }

    /* CREATE SPEED BUTTON */

    function createButton(label, value) {
        const btn = document.createElement('div');

        btn.innerText = label;

        Object.assign(btn.style, {
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: '#1f2937',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: 'pointer',
            transition: 'all .2s',
            userSelect: 'none',
            fontFamily: 'Arial',
            boxShadow: '0 2px 10px rgba(0,0,0,.35)'
        });

        btn.onclick = () => setSpeed(value);

        btn.onmouseenter = () => {
            if (speed !== value) btn.style.background = '#374151';
        };

        btn.onmouseleave = () => {
            if (speed !== value) btn.style.background = '#1f2937';
        };

        buttons[value] = btn;

        return btn;
    }

    /* CREATE LEFT UI */

    function createSpeedUI() {
        if (document.getElementById(UI_ID)) return;

        const container = document.createElement('div');
        container.id = UI_ID;

        Object.assign(container.style, {
            position: 'fixed',
            left: '70px',
            top: '5%',
            zIndex: '999999999',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px'
        });

        container.appendChild(createButton('1x', 1));
        container.appendChild(createButton('2x', 2));
        container.appendChild(createButton('4x', 4));
        container.appendChild(createButton('9x', 9));

        document.documentElement.appendChild(container);

        updateButtons();
    }

    /* AUTO-CONFIRM + BLOCK LEAVE */

    const nativeConfirm = window.confirm;

    window.confirm = new Proxy(nativeConfirm, {
        apply(target, thisArg, args) {
            console.log('[Auto-confirm]', args[0]);
            return true;
        }
    });

    const originalAddEventListener =
        EventTarget.prototype.addEventListener;

    EventTarget.prototype.addEventListener =
        function(type, listener, options) {
            if (type === 'beforeunload') {
                console.warn('[Blocked beforeunload]');
                return;
            }

            return originalAddEventListener.call(
                this, type, listener, options
            );
        };

    Object.defineProperty(window, 'onbeforeunload', {
        get: () => null,
        set: () => {},
        configurable: true
    });

    /* INDEXEDDB TOGGLE */

    let disabled = localStorage.getItem(STORAGE_KEY) === "true";

    function blockIndexedDB() {
        const props = [
            'indexedDB',
            'webkitIndexedDB',
            'mozIndexedDB',
            'msIndexedDB'
        ];

        for (const prop of props) {
            try {
                Object.defineProperty(window, prop, {
                    get: () => undefined,
                    set: () => {},
                    configurable: false
                });
            } catch (e) {}
        }
    }

    if (disabled) blockIndexedDB();

    /* DELETE ALL INDEXEDDB */

    async function deleteAllIndexedDB() {
        if (!window.indexedDB || !indexedDB.databases) {
            return false;
        }

        try {
            const databases = await indexedDB.databases();

            const results = await Promise.all(
                databases
                    .filter(db => db.name)
                    .map(db => new Promise(resolve => {
                        const request = indexedDB.deleteDatabase(db.name);

                        request.onsuccess = () => {
                            console.log('[Deleted]', db.name);
                            resolve(true);
                        };

                        request.onerror = () => {
                            console.warn('[Delete failed]', db.name);
                            resolve(false);
                        };

                        request.onblocked = () => {
                            console.warn('[Delete blocked]', db.name);
                            resolve(false);
                        };
                    }))
            );

            return results.every(Boolean);
        } catch (err) {
            console.error(err);
            return false;
        }
    }

    /* STORAGE MONITOR - AUTO CLEAN AT 3000 MB */

    let cleaningStorage = false;

    async function monitorStorage() {
        if (cleaningStorage || disabled) return;

        try {
            if (!navigator.storage || !navigator.storage.estimate) return;

            const estimate = await navigator.storage.estimate();
            const usedMB = estimate.usage / 1024 / 1024;

            console.log(`[Storage] ${usedMB.toFixed(2)} MB`);

            if (usedMB >= MAX_STORAGE_MB) {
                cleaningStorage = true;

                console.warn('[AUTO CLEAN] Storage limit reached');

                const deleted = await deleteAllIndexedDB();

                if (deleted) {
                    console.log('[AUTO CLEAN] IndexedDB cleanup completed');

                    setTimeout(() => {
                        location.reload();
                    }, 1500);
                } else {
                    cleaningStorage = false;
                    console.warn('[AUTO CLEAN] Some databases could not be deleted');
                }
            }
        } catch (err) {
            console.error('[Storage Monitor]', err);
            cleaningStorage = false;
        }
    }

    /* INDEXEDDB UI */

    function createIndexedDBUI() {
        if (!document.body) return;
        if (document.getElementById(DB_UI_ID)) return;

        const controls = document.createElement('div');
        controls.id = DB_UI_ID;

        const toggleBtn = document.createElement("button");

        function updateToggleUI() {
            toggleBtn.textContent =
                disabled ? "IndexedDB: OFF" : "IndexedDB: ON";

            toggleBtn.style.background =
                disabled ? "#c0392b" : "#27ae60";
        }

        Object.assign(toggleBtn.style, {
            position: "fixed",
            top: "40px",
            right: "200px",
            zIndex: "999999",
            padding: "6px 10px",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "12px"
        });

        updateToggleUI();

        toggleBtn.onclick = () => {
            disabled = !disabled;
            localStorage.setItem(STORAGE_KEY, disabled);
            location.reload();
        };

        controls.appendChild(toggleBtn);

        const clearBtn = document.createElement("div");

        Object.assign(clearBtn.style, {
            position: "fixed",
            top: "40px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: "999999",
            padding: "8px 14px",
            background: "#d9534f",
            color: "#fff",
            fontSize: "14px",
            borderRadius: "20px",
            cursor: "pointer",
            userSelect: "none"
        });

        clearBtn.onclick = async () => {
            if (!confirm('Delete all IndexedDB databases for this website?')) {
                return;
            }

            const deleted = await deleteAllIndexedDB();

            if (deleted) {
                alert("IndexedDB deletion completed.");
                updateUsage();
            } else {
                alert("Some IndexedDB databases could not be deleted.");
            }
        };

        async function updateUsage() {
            try {
                const estimate = await navigator.storage.estimate();

                const usedMB = (
                    estimate.usage / 1024 / 1024
                ).toFixed(2);

                clearBtn.innerHTML =
                    `🗑 Clear IndexedDB (${usedMB} MB)`;
            } catch (err) {
                clearBtn.innerHTML = "🗑 Clear IndexedDB";
            }
        }

        updateUsage();
        setInterval(updateUsage, 5000);

        controls.appendChild(clearBtn);
        document.body.appendChild(controls);
    }

    /* OBSERVERS */

    let scanPending = false;

    const observer = new MutationObserver(() => {
        if (!document.getElementById(UI_ID)) {
            createSpeedUI();
        }

        if (document.body && !document.getElementById(DB_UI_ID)) {
            createIndexedDBUI();
        }

        if (scanPending) return;

        scanPending = true;

        requestAnimationFrame(() => {
            scanPending = false;
            applyVideoSpeed();
        });
    });

    /* INITIALIZATION */

    function initializeScript() {
        if (!document.documentElement) return;

        createSpeedUI();
        createIndexedDBUI();

        applyVideoSpeed();
        updateButtons();

        console.log('[Ultimate Loaded]', speed + 'x');
    }

    function startObserver() {
        if (!document.documentElement) return;

        observer.observe(document.documentElement, {
            childList: true,
            subtree: true
        });
    }

    if (document.documentElement) {
        startObserver();
    } else {
        const rootObserver = new MutationObserver(() => {
            if (document.documentElement) {
                rootObserver.disconnect();
                startObserver();
                initializeScript();
            }
        });

        rootObserver.observe(document, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initializeScript,
            { once: true }
        );
    } else {
        initializeScript();
    }

    window.addEventListener('pageshow', initializeScript);

    window.addEventListener('popstate', () => {
        setTimeout(initializeScript, 0);
    });

    /* PERIODIC RECOVERY */

    setInterval(() => {
        if (!document.getElementById(UI_ID)) {
            createSpeedUI();
        }

        if (document.body && !document.getElementById(DB_UI_ID)) {
            createIndexedDBUI();
        }

        applyVideoSpeed();
    }, 2000);

    setInterval(monitorStorage, 15000);

})();
