
// ==UserScript==
// @name         TD + Q + SA + SAVE + SKIP + SHIFT+= + MORE Tools
// @namespace    http://tampermonkey.net/
// @version      5.0
// @description  Floating TD, Q, SA, SAVE, SKIP, SHIFT+= and MORE tools
// @match        *://*/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    /* =========================================================
       TD CLICK
    ========================================================= */

    function clickTD() {
        const selector =
        'path[fill-rule="evenodd"][d="M13 9.5h5v-2h-5v2zm0 7h5v-2h-5v2zm6 4.5H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2zM6 11h5V6H6v5zm1-4h3v3H7V7zM6 18h5v-5H6v5zm1-4h3v3H7v-3z"]';

        const path = document.querySelector(selector);
        if (!path) return console.log("TD not found");

        const clickable = path.closest('button,[role=button],div,span,svg') || path;
        clickable.click?.();

        path.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true, view: window
        }));
    }

    /* =========================================================
       Q CLICK
    ========================================================= */

    function clickQ() {
        const selector =
        'path[d="m19.07 4.93-1.41 1.41C19.1 7.79 20 9.79 20 12c0 4.42-3.58 8-8 8s-8-3.58-8-8c0-4.08 3.05-7.44 7-7.93v2.02C8.16 6.57 6 9.03 6 12c0 3.31 2.69 6 6 6s6-2.69 6-6c0-1.66-.67-3.16-1.76-4.24l-1.41 1.41C15.55 9.9 16 10.9 16 12c0 2.21-1.79 4-4 4s-4-1.79-4-4c0-1.86 1.28-3.41 3-3.86v2.14c-.6.35-1 .98-1 1.72 0 1.1.9 2 2 2s2-.9 2-2c0-.74-.4-1.38-1-1.72V2h-1C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-2.76-1.12-5.26-2.93-7.07z"]';

        const path = document.querySelector(selector);
        if (!path) return console.log("Q not found");

        const clickable = path.closest('button,[role=button],div,span,svg') || path;
        clickable.click?.();

        path.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true, view: window
        }));
    }

    /* =========================================================
       SA CLICK
    ========================================================= */

    function clickSA() {
        const selector =
        'path[d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 14v-2.47l6.88-6.88c.2-.2.51-.2.71 0l1.77 1.77c.2.2.2.51 0 .71L8.47 14H6zm12 0h-7.5l2-2H18v2z"]';

        const path = document.querySelector(selector);
        if (!path) return console.log("SA not found");

        const clickable = path.closest('button,[role=button],div,span,svg') || path;
        clickable.click?.();

        path.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true, view: window
        }));
    }

    /* =========================================================
       SAVE - CTRL + S
    ========================================================= */

    function clickSave() {
        document.dispatchEvent(new KeyboardEvent('keydown', {
            key: 's',
            code: 'KeyS',
            keyCode: 83,
            which: 83,
            ctrlKey: true,
            bubbles: true,
            cancelable: true
        }));

        console.log("Ctrl + S sent");
    }

    /* =========================================================
       SHIFT + = (PLUS)
    ========================================================= */

    function clickShiftPlus() {
        const options = {
            key: '+',
            code: 'Equal',
            keyCode: 187,
            which: 187,
            shiftKey: true,
            bubbles: true,
            cancelable: true
        };

        document.dispatchEvent(new KeyboardEvent('keydown', options));
        document.dispatchEvent(new KeyboardEvent('keyup', options));

        console.log("SHIFT + = sent");
    }

    /* =========================================================
       SKIP - REASON FOR SKIPPING
    ========================================================= */

    function findSkipDropdown() {
        const elements = document.querySelectorAll(
            'div.MuiSelect-select[role="button"][aria-haspopup="listbox"]'
        );

        for (const el of elements) {
            if (el.textContent.trim().includes('Reason for skipping')) {
                return el;
            }
        }

        return null;
    }

    function clickSkip() {
        const dropdown = findSkipDropdown();

        if (!dropdown) {
            console.log("SKIP: Reason for skipping dropdown not found");
            return;
        }

        console.log("SKIP: Dropdown found", dropdown);

        dropdown.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });

        dropdown.focus();

        const rect = dropdown.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;

        dropdown.dispatchEvent(new PointerEvent('pointerdown', {
            bubbles: true, cancelable: true, view: window,
            clientX: x, clientY: y, button: 0, buttons: 1,
            pointerId: 1, pointerType: 'mouse', isPrimary: true
        }));

        dropdown.dispatchEvent(new MouseEvent('mousedown', {
            bubbles: true, cancelable: true, view: window,
            clientX: x, clientY: y, button: 0, buttons: 1
        }));

        dropdown.dispatchEvent(new PointerEvent('pointerup', {
            bubbles: true, cancelable: true, view: window,
            clientX: x, clientY: y, button: 0, buttons: 0,
            pointerId: 1, pointerType: 'mouse', isPrimary: true
        }));

        dropdown.dispatchEvent(new MouseEvent('mouseup', {
            bubbles: true, cancelable: true, view: window,
            clientX: x, clientY: y, button: 0
        }));

        dropdown.dispatchEvent(new MouseEvent('click', {
            bubbles: true, cancelable: true, view: window,
            clientX: x, clientY: y, button: 0
        }));

        setTimeout(() => {
            if (dropdown.getAttribute('aria-expanded') !== 'true') {
                console.log("SKIP: Trying native click");
                dropdown.click();
            }
        }, 150);
    }

    /* =========================================================
       MORE - THREE DOTS CLICK
    ========================================================= */

    function clickMore() {
        const selector =
        'svg[data-testid="MoreHorizIcon"] path[d="M6 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm12 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm-6 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"]';

        const path = document.querySelector(selector);

        if (!path) {
            console.log("MORE not found");
            return;
        }

        const clickable = path.closest('button,[role=button]') || path;
        clickable.click();

        console.log("MORE clicked");
    }

    /* =========================================================
       BUTTON CREATOR
    ========================================================= */

    function createButton(text, top, onClick) {
        const btn = document.createElement('div');

        btn.innerText = text;
        btn.dataset.tmToolButton = text;

        Object.assign(btn.style, {
            position: 'fixed',
            top: top + 'px',
            left: '15px',
            width: '45px',
            height: '45px',
            background: '#0078ff',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: '2147483647',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '11px',
            fontFamily: 'Arial, sans-serif',
            userSelect: 'none',
            transition: 'transform 0.15s'
        });

        btn.onmouseenter = () => {
            btn.style.transform = 'scale(1.12)';
        };

        btn.onmouseleave = () => {
            btn.style.transform = 'scale(1)';
        };

        btn.onclick = function (event) {
            event.preventDefault();
            event.stopPropagation();
            onClick();
        };

        document.body.appendChild(btn);
    }

    /* =========================================================
       INIT
    ========================================================= */

    function init() {
        if (document.querySelector('[data-tm-tool-button="TD"]')) {
            return;
        }

        createButton("TD", 40, clickTD);
        createButton("Q", 95, clickQ);
        createButton("SA", 150, clickSA);
        createButton("SAVE", 205, clickSave);
        createButton("SKIP", 260, clickSkip);
        createButton("SHIFT+=", 315, clickShiftPlus);
        createButton("MORE", 370, clickMore);

        console.log("TM Tools loaded: TD / Q / SA / SAVE / SKIP / SHIFT+= / MORE");
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
