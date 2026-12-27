/*
 * kleos-gift.js — REMEMBER THE TEXT REVEAL
 * Upload this file beside kleos-gift.css in LTA-Stylesheet.
 *
 * Opening a case saves one small "1" flag in this browser's localStorage.
 * No names, accounts, story text, image data, or timestamps are saved.
 * This script sends no requests and does not change the case's appearance.
 */

(function () {
    "use strict";

    // Loading the script twice should not add duplicate event listeners.
    if (window.LTAGiftReveal) {
        window.LTAGiftReveal.refresh();
        return;
    }

    const storagePrefix = "lta-gift-opened:";
    const openedThisVisit = new Set();

    // Read this case's saved flag. Storage can be blocked in some browsers.
    function wasOpened(giftId) {
        if (openedThisVisit.has(giftId)) {
            return true;
        }

        try {
            return window.localStorage.getItem(storagePrefix + giftId) === "1";
        } catch (error) {
            return false;
        }
    }

    // Show every continuation associated with this specific case.
    function showText(giftId) {
        const textBlocks = document.querySelectorAll("[data-reveal-after-gift]");

        textBlocks.forEach(function (block) {
            if (block.getAttribute("data-reveal-after-gift") !== giftId) {
                return;
            }

            block.hidden = false;
            block.removeAttribute("hidden");
            block.style.removeProperty("display");
        });
    }

    // Remember opening the case, then reveal the continuation immediately.
    function rememberOpened(giftId) {
        if (!giftId) {
            return;
        }

        if (!openedThisVisit.has(giftId)) {
            openedThisVisit.add(giftId);

            try {
                window.localStorage.setItem(storagePrefix + giftId, "1");
            } catch (error) {
                // The text still works for this visit if saving is blocked.
            }
        }

        showText(giftId);
    }

    // Restore saved reveals when this post is loaded again.
    function refresh() {
        const textBlocks = document.querySelectorAll("[data-reveal-after-gift]");

        textBlocks.forEach(function (block) {
            const giftId = block.getAttribute("data-reveal-after-gift");

            if (giftId && wasOpened(giftId)) {
                showText(giftId);
            }
        });

        // Also handle a browser restoring a case that was already open.
        const gifts = document.querySelectorAll(".kg-gift[data-gift-id]");

        gifts.forEach(function (gift) {
            const openCase = gift.querySelector(".kg-state--case:checked");

            if (openCase) {
                rememberOpened(gift.getAttribute("data-gift-id"));
            }
        });
    }

    // The existing case-opening radio button triggers the reveal.
    document.addEventListener("change", function (event) {
        const control = event.target;

        if (!(control instanceof Element)) {
            return;
        }

        if (!control.matches(".kg-state--case") || !control.checked) {
            return;
        }

        const gift = control.closest(".kg-gift[data-gift-id]");

        if (gift) {
            rememberOpened(gift.getAttribute("data-gift-id"));
        }
    });

    // Keep another open tab in sync when it receives the same saved flag.
    window.addEventListener("storage", function (event) {
        if (!event.key || !event.key.startsWith(storagePrefix) || event.newValue !== "1") {
            return;
        }

        const giftId = event.key.slice(storagePrefix.length);
        openedThisVisit.add(giftId);
        showText(giftId);
    });

    // A small refresh hook is also available for posts loaded by AJAX.
    window.LTAGiftReveal = { refresh: refresh };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refresh, { once: true });
    } else {
        refresh();
    }

    window.addEventListener("pageshow", refresh);
}());
