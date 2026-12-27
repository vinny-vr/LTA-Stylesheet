/*
 * hidden-text.js
 * Click a marked button, image, link, or label to reveal matching text.
 * The reveal is remembered in this browser with one small "1" flag.
 * No personal information or post content is stored or sent.
 *
 * Trigger: data-reveal="post-01"
 * Text:    data-hidden-text="post-01" hidden style="display: none;"
 * Use a different name for each independent reveal.
 */

(function () {
    "use strict";

    // Repeated script tags should not add repeated listeners.
    if (window.HiddenText) {
        window.HiddenText.refresh();
        return;
    }

    const storagePrefix = "hidden-text:";
    const revealedThisVisit = new Set();

    function readFlag(key) {
        try {
            return window.localStorage.getItem(key) === "1";
        } catch (error) {
            return false;
        }
    }

    // Show every block with the matching name, wherever it is on the page.
    function showText(name) {
        document.querySelectorAll("[data-hidden-text]").forEach(function (block) {
            if ((block.getAttribute("data-hidden-text") || "").trim() !== name) {
                return;
            }

            block.hidden = false;
            block.removeAttribute("hidden");
            block.style.removeProperty("display");
        });
    }

    // Save once per visit; still reveal immediately if storage is blocked.
    function reveal(name) {
        name = (name || "").trim();

        if (!name) {
            return;
        }

        if (!revealedThisVisit.has(name)) {
            revealedThisVisit.add(name);

            try {
                window.localStorage.setItem(storagePrefix + name, "1");
            } catch (error) {
                // Without storage, it remains revealed for this page visit.
            }
        }

        showText(name);
    }

    function refresh() {
        document.querySelectorAll("[data-hidden-text]").forEach(function (block) {
            const name = (block.getAttribute("data-hidden-text") || "").trim();

            if (!name) {
                return;
            }

            if (revealedThisVisit.has(name) || readFlag(storagePrefix + name)) {
                showText(name);
                return;
            }

            // Optional: carry over an existing flag from an older script.
            const previousKey = block.getAttribute("data-previous-storage-key");

            if (previousKey && readFlag(previousKey)) {
                reveal(name);
            }
        });

        // Support radio/checkbox triggers restored as checked by the browser.
        document.querySelectorAll("input[data-reveal]:checked").forEach(function (input) {
            reveal(input.getAttribute("data-reveal"));
        });
    }

    // Any clickable element can be a trigger, including a label or an image.
    document.addEventListener("click", function (event) {
        if (event.defaultPrevented || !(event.target instanceof Element)) {
            return;
        }

        const trigger = event.target.closest("[data-reveal]");

        if (!trigger || trigger.matches(":disabled, [aria-disabled='true']")) {
            return;
        }

        // These controls reveal only when checked, through the change handler.
        if (trigger.matches("input[type='radio'], input[type='checkbox']")) {
            return;
        }

        reveal(trigger.getAttribute("data-reveal"));
    });

    document.addEventListener("change", function (event) {
        const input = event.target;

        if (input instanceof Element && input.matches("input[data-reveal]") && input.checked) {
            reveal(input.getAttribute("data-reveal"));
        }
    });

    // A reveal in another tab can update this page too.
    window.addEventListener("storage", function (event) {
        if (!event.key || !event.key.startsWith(storagePrefix) || event.newValue !== "1") {
            return;
        }

        const name = event.key.slice(storagePrefix.length);
        revealedThisVisit.add(name);
        showText(name);
    });

    // Call HiddenText.refresh() after inserting new posts with AJAX, if needed.
    window.HiddenText = { refresh: refresh };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", refresh, { once: true });
    } else {
        refresh();
    }

    window.addEventListener("pageshow", refresh);
}());
