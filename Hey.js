// ==UserScript==
// @name         YouTube Auto Unsubscribe (Fixed + Whitelist)
// @namespace    https://youtube.com/
// @version      1.4
// @match        https://www.youtube.com/feed/channels*
// @grant        none
// ==/UserScript==

(async function () {
    'use strict';

    let running = false;
    let paused = false;

    let success = 0;
    let failed = 0;
    let processed = 0;

    const whitelist = ["MRDACUDAO", "Gerand"];
    const delay = (ms) => new Promise(r => setTimeout(r, ms));

    // ---------------- UI ----------------
    const panel = document.createElement("div");
    panel.style = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 99999;
        background: #111;
        color: white;
        padding: 12px;
        border-radius: 10px;
        font-family: Arial;
        width: 240px;
    `;

    panel.innerHTML = `
        <b>Unsub Tool</b><br><br>
        <button id="start">Start</button>
        <button id="pause">Pause</button>
        <button id="resume">Resume</button>
        <hr>
        <div id="stats">Ready</div>
    `;

    document.body.appendChild(panel);

    const stats = panel.querySelector("#stats");

    function update() {
        stats.innerHTML = `
        📊 ${processed}<br>
        ✅ ${success}<br>
        ❌ ${failed}<br>
        ⏸ ${paused ? "Yes" : "No"}
        `;
    }

    function getChannelName(el) {
        const name =
            el.querySelector("#channel-title")?.innerText ||
            el.querySelector("yt-formatted-string#text")?.innerText ||
            el.innerText ||
            "";

        return name.trim();
    }

    function isWhitelisted(name) {
        return whitelist.some(w =>
            name.toLowerCase().includes(w.toLowerCase())
        );
    }

    async function waitForButtons() {
        await delay(800);
    }

    async function run() {
        running = true;

        while (running) {
            if (paused) {
                await delay(300);
                continue;
            }

            const channels = document.querySelectorAll("ytd-channel-renderer");

            if (!channels.length) {
                await delay(1000);
                continue;
            }

            for (const ch of channels) {
                if (!running) break;
                if (paused) break;

                processed++;

                const name = getChannelName(ch);

                // 🛡 whitelist check
                if (isWhitelisted(name)) {
                    console.log("SKIP (whitelist):", name);
                    continue;
                }

                try {
                    const btn =
                        ch.querySelector('button[aria-label*="Unsubscribe"]') ||
                        ch.querySelector('yt-button-renderer button');

                    if (!btn) {
                        failed++;
                        update();
                        continue;
                    }

                    btn.click();
                    await waitForButtons();

                    const confirm =
                        document.querySelector('yt-confirm-dialog-renderer #confirm-button button');

                    if (confirm) {
                        confirm.click();
                        success++;
                        console.log("UNSUB:", name);
                    } else {
                        failed++;
                    }

                } catch (e) {
                    failed++;
                }

                update();
                await delay(1200);
            }

            window.scrollTo(0, document.documentElement.scrollHeight);
            await delay(1500);
        }
    }

    // ---------------- CONTROLS ----------------
    panel.querySelector("#start").onclick = () => {
        if (!running) run();
    };

    panel.querySelector("#pause").onclick = () => {
        paused = true;
    };

    panel.querySelector("#resume").onclick = () => {
        paused = false;
    };

})();
