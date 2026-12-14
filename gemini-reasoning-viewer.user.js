// ==UserScript==
// @name         Gemini Reasoning Inline Viewer (Observer & Scroll-Lock Optimized)
// @namespace    http://tampermonkey.net/
// @version      10.1
// @description  Uses MutationObserver and requestAnimationFrame to prioritize handling the 'more' button within tables and perfects scroll control.
// @author       Your Friend
// @match        https://gemini.google.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=google.com
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    // [Security] Create Trusted Types policy (Response to Google Gemini security policy)
    let ttPolicy;
    if (window.trustedTypes && window.trustedTypes.createPolicy) {
        ttPolicy = window.trustedTypes.createPolicy('gemini-accordion-policy', {
            createHTML: (string) => string,
            createScript: (string) => string,
            createScriptURL: (string) => string,
        });
    }

    // [Performance] Debounce utility (Prevents MutationObserver overhead)
    function debounce(fn, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }

    // [Robustness] Integrated Search Engine: Selector candidates + Text matching + Structural feature inspection
    function safeQuery(config) {
        const { selectors = [], textMatch = null, root = document, all = false } = config;

        for (const selector of selectors) {
            const elements = Array.from(root.querySelectorAll(selector));
            const matches = textMatch
                ? elements.filter(el => el.textContent.includes(textMatch))
                : elements;
            if (matches.length > 0) {
                return all ? matches : matches[0];
            }
        }
        return null;
    }

    // Intercept browser scrollIntoView engine (Prevents scroll jumping at the source)
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function () {
        if (document.body.classList.contains('gemini-ghost-scraping')) return;
        return originalScrollIntoView.apply(this, arguments);
    };

    // Hybrid theme and layout integration CSS injection
    if (!document.getElementById('gemini-accordion-hybrid-style')) {
        const styleTag = document.createElement('style');
        styleTag.id = 'gemini-accordion-hybrid-style';
        const cssContent = `
            .gemini-accordion-wrapper {
                width: 100%; box-sizing: border-box; border-radius: 12px; margin-top: 10px; margin-bottom: 16px;
                font-family: Google Sans, "Google Sans Text", sans-serif; overflow: hidden; transition: background-color 0.2s, border-color 0.2s;
            }
            .gemini-accordion-bar { padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; cursor: pointer; transition: background-color 0.2s; }
            .gemini-accordion-left-area { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; }
            .gemini-accordion-logo { width: 16px; height: 16px; flex: none; display: inline-block; vertical-align: middle; }
            .gemini-accordion-chevron { width: 16px; height: 16px; transition: transform 0.2s; flex: none; }
            .gemini-accordion-content { display: none; padding: 16px 20px 20px 20px; overflow-x: auto; overflow-y: auto; max-height: 500px; overscroll-behavior: contain; }
            .gemini-custom-model-badge { margin-top: 16px; padding-top: 12px; font-size: 12px; font-weight: 500; font-family: Google Sans, sans-serif; letter-spacing: 0.2px; }
            .gemini-accordion-content * { background-color: transparent !important; background: transparent !important; border: none !important; box-shadow: none !important; }

            /* Dark Mode Theme */
            body.gemini-theme-dark .gemini-accordion-wrapper { background-color: #1e1e1e; border: 1px solid #2f3032; }
            body.gemini-theme-dark .gemini-accordion-bar:hover { background-color: #2d2f31; }
            body.gemini-theme-dark .gemini-accordion-title-text { color: #e3e3e3; }
            body.gemini-theme-dark .gemini-accordion-chevron { fill: #9aa0a6; }
            body.gemini-theme-dark .gemini-accordion-right-text { color: #9aa0a6; font-size: 13px; font-weight: 500; }
            body.gemini-theme-dark .gemini-accordion-content { border-top: 1px solid #2f3032; }
            body.gemini-theme-dark .gemini-custom-model-badge { border-top: 1px solid #2f3032; color: #9aa0a6; }
            body.gemini-theme-dark .gemini-accordion-content p { color: #e3e3e3 !important; margin-bottom: 16px !important; font-size: 14px !important; line-height: 1.6 !important; }
            body.gemini-theme-dark .gemini-accordion-content h1, body.gemini-theme-dark .gemini-accordion-content h2, body.gemini-theme-dark .gemini-accordion-content h3, body.gemini-theme-dark .gemini-accordion-content h4 { color: #ffffff !important; margin-top: 20px !important; margin-bottom: 10px !important; font-weight: 600 !important; }

            /* Light Mode Theme */
            body.gemini-theme-light .gemini-accordion-wrapper { background-color: #f0f4f9; border: 1px solid #dadce0; }
            body.gemini-theme-light .gemini-accordion-bar:hover { background-color: #e1e5ea; }
            body.gemini-theme-light .gemini-accordion-title-text { color: #1f1f1f; }
            body.gemini-theme-light .gemini-accordion-chevron { fill: #5f6368; }
            body.gemini-theme-light .gemini-accordion-right-text { color: #5f6368; font-size: 13px; font-weight: 500; }
            body.gemini-theme-light .gemini-accordion-content { border-top: 1px solid #dadce0; }
            body.gemini-theme-light .gemini-custom-model-badge { border-top: 1px solid #dadce0; color: #5f6368; }
            body.gemini-theme-light .gemini-accordion-content p { color: #1f1f1f !important; margin-bottom: 16px !important; font-size: 14px !important; line-height: 1.6 !important; }
            body.gemini-theme-light .gemini-accordion-content h1, body.gemini-theme-light .gemini-accordion-content h2, body.gemini-theme-light .gemini-accordion-content h3, body.gemini-theme-light .gemini-accordion-content h4 { color: #000000 !important; margin-top: 20px !important; margin-bottom: 10px !important; font-weight: 600 !important; }

            .gemini-accordion-wrapper.gemini-active .gemini-accordion-chevron { transform: rotate(90deg); }

            /* Ghost Virtual Isolation Spec */
            body.gemini-ghost-scraping .cdk-overlay-container,
            body.gemini-ghost-scraping .cdk-overlay-connected-position-bounding-box,
            body.gemini-ghost-scraping [popover="manual"] {
                position: fixed !important; left: -9999px !important; top: -9999px !important; width: 0 !important; height: 0 !important; overflow: hidden !important; opacity: 0 !important; pointer-events: none !important;
            }
        `;
        styleTag.appendChild(document.createTextNode(cssContent));
        document.head.appendChild(styleTag);
    }

    // [Recovery & Optimization] Theme detection logic: Real background color analysis
    function monitorThemeEnvironment() {
        const bodyBg = window.getComputedStyle(document.body).backgroundColor;
        const rgb = bodyBg.match(/\d+/g);
        let isDark = false;

        if (rgb && rgb.length >= 3) {
            const brightness = (parseInt(rgb[0]) + parseInt(rgb[1]) + parseInt(rgb[2])) / 3;
            isDark = brightness < 128;
        } else {
            isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }

        if (document.body.classList.contains('dark-theme') || document.documentElement.getAttribute('data-theme') === 'dark') {
            isDark = true;
        }

        const currentTheme = isDark ? 'gemini-theme-dark' : 'gemini-theme-light';
        const otherTheme = isDark ? 'gemini-theme-light' : 'gemini-theme-dark';

        if (!document.body.classList.contains(currentTheme)) {
            document.body.classList.remove(otherTheme);
            document.body.classList.add(currentTheme);
        }
    }

    function robustClick(element) {
        if (!element) return;
        if (typeof element.click === 'function') {
            element.click();
        } else {
            const events = ['mousedown', 'mouseup', 'click'];
            events.forEach(eventType => {
                element.dispatchEvent(new MouseEvent(eventType, { bubbles: true, cancelable: true, view: window }));
            });
        }
    }

    function createGeminiColorLogo() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'gemini-accordion-logo');
        svg.setAttribute('viewBox', '0 0 24 24');
        const dPath = "M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z";
        const fills = ['#3186FF', 'url(#o-gemini-0)', 'url(#o-gemini-1)', 'url(#o-gemini-2)'];
        fills.forEach(fill => {
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', dPath); path.setAttribute('fill', fill); svg.appendChild(path);
        });
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        const gradients = [
            { id: 'o-gemini-0', x1: '7', x2: '11', y1: '15.5', y2: '12', color: '#08B962', op: '0' },
            { id: 'o-gemini-1', x1: '8', x2: '11.5', y1: '5.5', y2: '11', color: '#F94543', op: '0' },
            { id: 'o-gemini-2', x1: '3.5', x2: '17.5', y1: '13.5', y2: '12', color: '#FABC12', op: '0', offset2: '.46' }
        ];
        gradients.forEach(g => {
            const grad = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
            grad.setAttribute('gradientUnits', 'userSpaceOnUse'); grad.setAttribute('id', g.id);
            grad.setAttribute('x1', g.x1); grad.setAttribute('x2', g.x2); grad.setAttribute('y1', g.y1); grad.setAttribute('y2', g.y2);
            const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop1.setAttribute('stop-color', g.color); grad.appendChild(stop1);
            const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
            stop2.setAttribute('offset', g.offset2 || '1'); stop2.setAttribute('stop-color', g.color); stop2.setAttribute('stop-opacity', g.op);
            grad.appendChild(stop2); defs.appendChild(grad);
        });
        svg.appendChild(defs);
        return svg;
    }

    function createChevronSVG() {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'gemini-accordion-chevron');
        svg.setAttribute('viewBox', '0 0 24 24');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z');
        svg.appendChild(path);
        return svg;
    }

    function handleScrapingFailure(contentArea, moreBtn, rawHTML) {
        const msg = '❌ Google UI change detected! Source code for fixing has been copied to clipboard. Paste this to an AI for debugging.';
        navigator.clipboard.writeText(rawHTML).then(() => {
            contentArea.textContent = msg;
        }).catch(() => {
            contentArea.textContent = '❌ UI update detected! Auto-copy failed. Please copy layout manually via DevTools (F12).';
        });
        document.body.classList.remove('gemini-ghost-scraping');
        if (moreBtn) robustClick(moreBtn);
    }

    function injectInlineAccordion() {
        monitorThemeEnvironment();
        const messageBlocks = document.querySelectorAll('model-response, .model-response, .turn-content, [data-side="assistant"], mat-card');

        messageBlocks.forEach(messageBlock => {
            if (messageBlock.hasAttribute('data-gemini-injected')) return;
            messageBlock.setAttribute('data-gemini-injected', 'true');

            const moreBtn = safeQuery({
                root: messageBlock,
                selectors: [
                    'button:has(mat-icon[data-mat-icon-name="more_horiz"])',
                    'button:has(mat-icon[fonticon="more_horiz"])',
                    'button[aria-label*="More"]',
                    'button[aria-label*="더보기"]'
                ]
            });
            if (!moreBtn) return;

            const wrapper = document.createElement('div');
            wrapper.className = 'gemini-accordion-wrapper';
            const bar = document.createElement('div');
            bar.className = 'gemini-accordion-bar';
            const leftArea = document.createElement('div');
            leftArea.className = 'gemini-accordion-left-area';
            const logo = createGeminiColorLogo();
            const titleText = document.createElement('span');
            titleText.className = 'gemini-accordion-title-text';
            titleText.textContent = 'Reasoning Process';
            leftArea.appendChild(logo); leftArea.appendChild(titleText);
            const rightArea = document.createElement('div');
            Object.assign(rightArea.style, { display: 'flex', alignItems: 'center', gap: '6px' });
            const rightText = document.createElement('span');
            rightText.className = 'gemini-accordion-right-text';
            rightText.textContent = 'View Details';
            const chevron = createChevronSVG();
            rightArea.appendChild(rightText); rightArea.appendChild(chevron);
            bar.appendChild(leftArea); bar.appendChild(rightArea);
            const contentArea = document.createElement('div');
            contentArea.className = 'gemini-accordion-content';
            wrapper.appendChild(bar); wrapper.appendChild(contentArea);
            let isLoaded = false;

            bar.addEventListener('click', async (e) => {
                e.preventDefault(); e.stopPropagation();
                if (contentArea.style.display === 'block') {
                    contentArea.style.display = 'none';
                    wrapper.classList.remove('gemini-active');
                    rightText.style.display = 'inline';
                    return;
                }
                contentArea.style.display = 'block';
                wrapper.classList.add('gemini-active');
                rightText.style.display = 'none';
                if (isLoaded) return;

                while (contentArea.firstChild) contentArea.removeChild(contentArea.firstChild);
                const loadingNode = document.createTextNode('💡 Loading reasoning process...');
                contentArea.appendChild(loadingNode);
                document.body.classList.add('gemini-ghost-scraping');
                const scrollPositions = [];
                let parent = messageBlock;
                while (parent) {
                    if (parent.scrollTop !== undefined) scrollPositions.push({ el: parent, top: parent.scrollTop, left: parent.scrollLeft });
                    parent = parent.parentElement;
                }
                const winX = window.scrollX; const winY = window.scrollY;
                robustClick(moreBtn);
                await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

                const targetAction = safeQuery({
                    selectors: ['[data-test-id="thinking-steps-button"]', 'button:has(mat-icon[data-mat-icon-name="psychology"])', 'button'],
                    textMatch: '사고 단계'
                }) || safeQuery({
                    selectors: ['button'],
                    textMatch: 'Thinking steps'
                });

                if (!targetAction) {
                    const menuOverlay = document.querySelector('.cdk-overlay-container') || document.querySelector('[popover="manual"]');
                    handleScrapingFailure(contentArea, moreBtn, menuOverlay ? menuOverlay.outerHTML : document.body.outerHTML);
                    return;
                }
                robustClick(targetAction);

                let frameAttempts = 0;
                const maxFrameAttempts = 180;
                function processScrapingFrame() {
                    frameAttempts++;
                    if (document.body.classList.contains('gemini-ghost-scraping')) {
                        scrollPositions.forEach(pos => { pos.el.scrollTop = pos.top; pos.el.scrollLeft = pos.left; });
                        window.scrollTo(winX, winY);
                    }
                    const titleEl = safeQuery({
                        selectors: ['[data-test-id="context-sidebar-title"]', 'h2', 'div'],
                        textMatch: '사고 단계'
                    }) || safeQuery({
                        selectors: ['h2', 'div'],
                        textMatch: 'Thinking steps'
                    });

                    const headerDiv = titleEl?.parentElement;
                    if (headerDiv) {
                        const sidebarContainer = headerDiv.parentElement;
                        const bodyContainer = Array.from(sidebarContainer.children).find(child => child !== headerDiv);
                        if (bodyContainer && bodyContainer.textContent.trim().length > 10) {
                            while (contentArea.firstChild) contentArea.removeChild(contentArea.firstChild);
                            const clonedContent = bodyContainer.cloneNode(true);
                            let extractedModelName = "";
                            clonedContent.querySelectorAll('*').forEach(el => {
                                const txt = el.textContent.trim();
                                if ((txt.includes('모델 사용됨') || txt.includes('Extended') || txt.includes('Flash')) && txt.length < 50) extractedModelName = txt;
                            });
                            clonedContent.querySelectorAll('svg, img, mat-icon').forEach(el => el.remove());
                            const trashKeywords = ['완료', '모델 사용됨', '분석 사용됨', '사용됨', 'Extended'];
                            clonedContent.querySelectorAll('*').forEach(el => {
                                if (el.textContent.trim().length > 100) return;
                                const txt = el.textContent.trim();
                                if (trashKeywords.some(kw => txt === kw || txt.includes(kw))) el.remove();
                            });
                            while (clonedContent.firstChild) contentArea.appendChild(clonedContent.firstChild);
                            if (extractedModelName) {
                                const modelBadge = document.createElement('div');
                                modelBadge.className = 'gemini-custom-model-badge';
                                modelBadge.textContent = '✨ ' + extractedModelName;
                                contentArea.appendChild(modelBadge);
                            }
                            const closeBtn = safeQuery({
                                root: headerDiv,
                                selectors: ['[data-test-id="close-button"]', 'button:has(mat-icon[data-mat-icon-name="close"])', 'button']
                            });
                            if (closeBtn) robustClick(closeBtn);
                            document.body.classList.remove('gemini-ghost-scraping');
                            isLoaded = true;
                            return;
                        }
                    }
                    if (frameAttempts < maxFrameAttempts && !isLoaded) {
                        requestAnimationFrame(processScrapingFrame);
                    } else if (frameAttempts >= maxFrameAttempts) {
                        handleScrapingFailure(contentArea, moreBtn, document.body.outerHTML);
                    }
                }
                requestAnimationFrame(processScrapingFrame);
            });
            messageBlock.insertBefore(wrapper, messageBlock.firstChild);
        });
    }

    const mainDOMObserver = new MutationObserver(debounce((mutations) => {
        requestAnimationFrame(injectInlineAccordion);
    }, 100));

    mainDOMObserver.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style']
    });

    requestAnimationFrame(injectInlineAccordion);
})();
