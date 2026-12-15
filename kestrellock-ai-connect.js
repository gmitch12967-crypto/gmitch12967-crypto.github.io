;(function(){
    'use strict';
    if (window.__KL_AI_CONNECT_LOADED__ || document.getElementById('klai-float-btn')) return;
    try {
        Object.defineProperty(window, '__KL_AI_CONNECT_LOADED__', { value: true, writable: false, configurable: false });
    } catch (_) {
        window.__KL_AI_CONNECT_LOADED__ = true;
    }

    const CONFIG = Object.freeze({
        MAX_CHAT_MESSAGES: 40,
        SCREEN_CACHE_TTL_MS: 3000,
        PROBE_TIMEOUT_MS: 1500,
        LOCAL_REQ_TIMEOUT_MS: 60000,
        API_REQ_TIMEOUT_MS: 30000
    });

    const ALLOWED_LOCAL_ORIGINS = Object.freeze([
        'http://127.0.0.1:11434',
        'http://127.0.0.1:1234',
        'http://127.0.0.1:1337'
    ]);

    const ALLOWED_API_ORIGINS = Object.freeze([
        'https://api.groq.com',
        'https://generativelanguage.googleapis.com'
    ]);

    const ALLOWED_WEB_ORIGINS = Object.freeze([
        'https://chatgpt.com',
        'https://gemini.google.com',
        'https://claude.ai',
        'https://www.perplexity.ai'
    ]);

    const ENDPOINTS = Object.freeze({
        OLLAMA_TAGS: 'http://127.0.0.1:11434/api/tags',
        OLLAMA_CHAT: 'http://127.0.0.1:11434/api/chat',
        LMSTUDIO_MODELS: 'http://127.0.0.1:1234/v1/models',
        LMSTUDIO_CHAT: 'http://127.0.0.1:1234/v1/chat/completions',
        JAN_MODELS: 'http://127.0.0.1:1337/v1/models',
        JAN_CHAT: 'http://127.0.0.1:1337/v1/chat/completions',
        GROQ_CHAT: 'https://api.groq.com/openai/v1/chat/completions',
        GEMINI_CHAT: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'
    });

    const WEB_PROVIDERS = Object.freeze([
        Object.freeze({ name: 'ChatGPT (Free)', url: 'https://chatgpt.com/' }),
        Object.freeze({ name: 'Google Gemini (Free)', url: 'https://gemini.google.com/' }),
        Object.freeze({ name: 'Claude (Free)', url: 'https://claude.ai/' }),
        Object.freeze({ name: 'Perplexity (Free)', url: 'https://www.perplexity.ai/' })
    ]);

    const validateUrlOrigin = (url, allowedOrigins) => {
        const parsed = new URL(String(url));
        if (!allowedOrigins.includes(parsed.origin)) {
            throw new Error(`Blocked untrusted origin: ${parsed.origin}`);
        }
        return parsed.href;
    };

    let cachedScreenSummary = '';
    let cachedScreenTime = 0;
    let activeToastTimer = null;

    // Utility functions
    const kl = {
        qs: s => document.querySelector(s),
        qsa: s => Array.from(document.querySelectorAll(s)),
        create: (tag, attrs = {}, children = []) => {
            const el = document.createElement(tag);
            Object.entries(attrs).forEach(([k, v]) => {
                if (k === 'class') el.className = v;
                else if (k === 'style') Object.assign(el.style, v);
                else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
                else if (k === 'checked') el.checked = !!v;
                else el.setAttribute(k, v);
            });
            children.forEach(c => el.appendChild(c));
            return el;
        },
        escapeHTML: str => String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])),
        toast: (msg) => {
            const existing = document.querySelector('.klai-toast');
            if (existing) existing.remove();
            if (activeToastTimer) {
                clearTimeout(activeToastTimer);
                activeToastTimer = null;
            }
            const toast = kl.create('div', {
                class: 'klai-toast',
                style: { position: 'fixed', bottom: '80px', right: '16px', background: '#11192b', color: '#f8fafc', padding: '8px 12px', borderRadius: '4px', zIndex: 99999, border: '1px solid rgba(251,191,36,0.4)' }
            });
            toast.textContent = msg;
            document.body.appendChild(toast);
            activeToastTimer = setTimeout(() => {
                toast.remove();
                activeToastTimer = null;
            }, 3000);
        },
        clearChildren: (el) => {
            while (el && el.firstChild) el.removeChild(el.firstChild);
        },
        fetchWithTimeout: (url, opts = {}, timeout = CONFIG.PROBE_TIMEOUT_MS, allowedOrigins = ALLOWED_LOCAL_ORIGINS) => {
            const safeUrl = validateUrlOrigin(url, allowedOrigins);
            const controller = new AbortController();
            const id = setTimeout(() => controller.abort(), timeout);
            return fetch(safeUrl, { ...opts, signal: controller.signal }).finally(() => clearTimeout(id));
        },
        requestJson: async (url, opts = {}, timeoutMs = CONFIG.API_REQ_TIMEOUT_MS, externalSignal = null, allowedOrigins = ALLOWED_API_ORIGINS) => {
            const safeUrl = validateUrlOrigin(url, allowedOrigins);
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            const onExternalAbort = () => controller.abort();
            if (externalSignal) {
                if (externalSignal.aborted) controller.abort();
                else externalSignal.addEventListener('abort', onExternalAbort, { once: true });
            }
            try {
                const res = await fetch(safeUrl, { ...opts, signal: controller.signal });
                const rawText = await res.text();
                let data = null;
                try { data = rawText ? JSON.parse(rawText) : null; } catch (_) {}
                if (!res.ok) {
                    const errMsg = (data && ((data.error && (data.error.message || (typeof data.error === 'string' ? data.error : ''))) || data.message)) ||
                        (rawText ? rawText.slice(0, 200) : '') ||
                        `HTTP ${res.status}`;
                    throw new Error(errMsg);
                }
                if (!data && rawText) {
                    throw new Error('Invalid JSON response from server');
                }
                return data || {};
            } finally {
                clearTimeout(timer);
                if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
            }
        },
        scrubPath: (text) => {
            text = String(text || '');
            // Replace Windows user paths
            text = text.replace(/C:\\Users\\[^\\]+/gi, 'C:\\Users\\<USER>');
            // Mask emails
            text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[email masked]');
            // Mask SSNs (simple pattern)
            text = text.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[ssn masked]');
            return text;
        },
        getContext: () => {
            let ctx = '';
            const script = document.getElementById('kl-ai-context');
            if (script && script.type === 'text/plain') {
                ctx = script.textContent.trim();
            } else if (window.__KL_AI_CONTEXT__) {
                ctx = String(window.__KL_AI_CONTEXT__).trim();
            } else {
                const title = document.title;
                const headings = kl.qsa('h1, h2, h3').map(h => h.innerText).join(' | ');
                ctx = `Title: ${title}\nHeadings: ${headings}`;
            }
            return ctx;
        },
        getScreenSummary: () => {
            const now = Date.now();
            if (cachedScreenSummary && (now - cachedScreenTime) < CONFIG.SCREEN_CACHE_TTL_MS) {
                return cachedScreenSummary;
            }
            const drawerEl = document.getElementById('klai-drawer');
            const isDrawerVisible = drawerEl && drawerEl.style.display !== 'none';
            const prevDisp = drawerEl ? drawerEl.style.display : null;
            if (isDrawerVisible) drawerEl.style.display = 'none';
            let text = '';
            try { text = (document.body.innerText || document.body.textContent || '').replace(/\s+/g, ' ').trim(); } catch (_) {}
            if (isDrawerVisible && prevDisp !== null) drawerEl.style.display = prevDisp;
            cachedScreenSummary = text.slice(0, 1800);
            cachedScreenTime = now;
            return cachedScreenSummary;
        },
        copyText: async (text) => {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                try {
                    await navigator.clipboard.writeText(text);
                    return true;
                } catch (_) {}
            }
            // Fallback for file:// or restricted WebView contexts
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
            ta.remove();
            return ok;
        }
    };
    Object.freeze(kl);

    // Insert CSS
    const style = kl.create('style', {}, [document.createTextNode(`
        .klai-float-btn{
            position:fixed;bottom:16px;right:16px;z-index:99980;
            background:#0c1220;color:#fbbf24;border:1.5px solid #fbbf24;padding:9px 16px;
            border-radius:9999px;font-family:'Segoe UI',system-ui,sans-serif;font-size:13px;font-weight:700;
            cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,0.55);
            transition:transform .2s, background .2s;
        }
        .klai-float-btn:hover{transform:translateY(-2px);background:#11192b;}
        .klai-drawer{
            position:fixed;bottom:68px;right:16px;
            width:430px;max-width:95vw;height:82vh;max-height:700px;
            background:#0c1220;color:#f8fafc;border:1.5px solid rgba(251,191,36,0.55);
            border-radius:12px;box-shadow:0 16px 48px rgba(0,0,0,0.75);
            z-index:99990;display:flex;flex-direction:column;
            font-family:'Segoe UI',system-ui,sans-serif;font-size:13px;overflow:hidden;
        }
        .klai-opt-lbl{display:block;font-size:12px;color:#cbd5e1;margin:4px 0;cursor:pointer;}
        .klai-drawer-header{
            display:flex;justify-content:space-between;align-items:center;
            padding:8px 12px;background:#11192b;border-bottom:1px solid #060912;
        }
        .klai-drawer-tabs{display:flex;gap:4px;}
        .klai-tab{
            padding:4px 8px;cursor:pointer;border-radius:4px;
            background:#060912;color:#94a3b8;
        }
        .klai-tab.active{background:#11192b;color:#fbbf24;}
        .klai-drawer-body{flex:1;overflow:auto;padding:12px;}
        .klai-badge{
            background:#10b981;color:#f8fafc;padding:2px 6px;
            border-radius:4px;font-size:0.8rem;margin-bottom:8px;display:inline-block;
        }
        .klai-checkbox{margin-right:6px;}
        .klai-select{
            width:100%;padding:4px;margin:4px 0;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;border-radius:4px;
        }
        .klai-input{
            width:100%;padding:6px;margin:4px 0;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;border-radius:4px;box-sizing:border-box;
        }
        .klai-btn{
            background:#f59e0b;color:#11192b;padding:6px 12px;border:none;border-radius:4px;margin:4px 2px;cursor:pointer;font-weight:600;
        }
        .klai-btn:disabled{opacity:0.55;cursor:not-allowed;}
        .klai-btn-primary{background:#10b981;color:#11192b;}
        .klai-btn-muted{background:#334155;color:#f8fafc;}
        .klai-chat{display:flex;flex-direction:column;gap:8px;margin-top:8px;}
        .klai-msg{padding:6px 10px;border-radius:6px;max-width:90%;word-break:break-word;}
        .klai-msg.user{align-self:flex-end;background:#f59e0b;color:#11192b;}
        .klai-msg.ai{align-self:flex-start;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;}
        .klai-toast{animation:klai-fadein .2s;}
        @keyframes klai-fadein{from{opacity:0;}to{opacity:1;}}
    `)]);
    document.head.appendChild(style);

    // Floating button
    const floatBtn = kl.create('div', { id: 'klai-float-btn', class: 'klai-float-btn', title: 'AI Connect' }, [document.createTextNode('✨ AI Connect')]);
    document.body.appendChild(floatBtn);

    let drawer = null;
    let activeAbortController = null;

    const abortActiveRequest = () => {
        if (activeAbortController) {
            activeAbortController.abort();
            activeAbortController = null;
        }
    };

    const openDrawer = () => {
        if (drawer) { drawer.style.display = 'flex'; return; }
        drawer = kl.create('div', { id: 'klai-drawer', class: 'klai-drawer' }, [
            kl.create('div', { class: 'klai-drawer-header' }, [
                kl.create('div', { class: 'klai-drawer-tabs' }, [
                    kl.create('div', { class: 'klai-tab active', id: 'klai-tab-0' }, [document.createTextNode('On-Device AI')]),
                    kl.create('div', { class: 'klai-tab', id: 'klai-tab-1' }, [document.createTextNode('Free Web AI')]),
                    kl.create('div', { class: 'klai-tab', id: 'klai-tab-2' }, [document.createTextNode('Free API Key')])
                ]),
                kl.create('div', { style: { cursor: 'pointer' }, onClick: () => { abortActiveRequest(); drawer.style.display = 'none'; } }, [document.createTextNode('✖')])
            ]),
            kl.create('div', { class: 'klai-drawer-body', id: 'klai-drawer-body' }, [])
        ]);
        document.body.appendChild(drawer);
        initDrawer();
    };
    floatBtn.addEventListener('click', openDrawer);

    const initDrawer = () => {
        const body = kl.qs('#klai-drawer-body');
        const tabs = kl.qsa('.klai-tab');
        const tabContents = [];

        const switchTab = (idx) => {
            tabs.forEach((t, i) => { t.classList.toggle('active', i === idx); });
            tabContents.forEach((c, i) => { c.style.display = i === idx ? 'block' : 'none'; });
        };
        tabs.forEach((t, i) => t.addEventListener('click', () => switchTab(i)));

        // Load context
        const context = kl.getContext();
        const appNameMatch = /#\s*(.+)/.exec(context);
        const appName = appNameMatch ? appNameMatch[1].trim() : 'KestrelLock App';
        const badge = kl.create('div', { class: 'klai-badge' }, [document.createTextNode(`Product Brain Loaded: ${appName}`)]);
        body.appendChild(badge);

        // Checkboxes
        const scrubInput = kl.create('input', { type: 'checkbox', class: 'klai-checkbox', checked: true });
        const scrubCheckbox = kl.create('label', { class: 'klai-opt-lbl' }, [
            scrubInput,
            document.createTextNode(' Scrub PC & Username paths before sharing')
        ]);
        const screenInput = kl.create('input', { type: 'checkbox', class: 'klai-checkbox', checked: true });
        const screenCheckbox = kl.create('label', { class: 'klai-opt-lbl' }, [
            screenInput,
            document.createTextNode(' Include current screen summary')
        ]);
        body.appendChild(scrubCheckbox);
        body.appendChild(screenCheckbox);

        const buildSystemPrompt = () => {
            let prompt = context;
            if (screenInput.checked) {
                let screen = kl.getScreenSummary();
                if (scrubInput.checked) screen = kl.scrubPath(screen);
                prompt += `\n\nScreen Summary:\n${screen}`;
            }
            return prompt;
        };

        const appendChatMsg = (container, role, content) => {
            while (container.children.length >= CONFIG.MAX_CHAT_MESSAGES) {
                container.removeChild(container.firstElementChild);
            }
            const msgDiv = kl.create('div', { class: `klai-msg ${role}` });
            const lines = String(content || '').split('\n');
            lines.forEach((line, idx) => {
                if (idx > 0) msgDiv.appendChild(document.createElement('br'));
                msgDiv.appendChild(document.createTextNode(line));
            });
            container.appendChild(msgDiv);
            container.scrollTop = container.scrollHeight;
        };

        // Tab 0: On-Device AI
        const tab0 = kl.create('div', { style: { display: 'block' } });
        tabContents.push(tab0);
        const statusDiv = kl.create('div', { style: { margin: '8px 0' } });
        tab0.appendChild(statusDiv);
        const modelSelect = kl.create('select', { class: 'klai-select', id: 'klai-model-select' });
        modelSelect.addEventListener('change', () => {
            const opt = modelSelect.selectedOptions && modelSelect.selectedOptions[0];
            modelSelect.dataset.type = opt && opt.dataset ? (opt.dataset.type || '') : '';
        });
        tab0.appendChild(modelSelect);

        const quickContainer = kl.create('div', { style: { margin: '8px 0' } });
        const quickPrompts = [
            { label: 'Explain this screen', text: 'Explain this screen' },
            { label: 'Check for risks / issues', text: 'Check for risks / issues' },
            { label: 'Walk me through step-by-step', text: 'Walk me through step-by-step' }
        ];
        const questionInput = kl.create('textarea', { class: 'klai-input', placeholder: 'Ask a question...' });
        quickPrompts.forEach(p => {
            const btn = kl.create('button', { class: 'klai-btn', onClick: () => { questionInput.value = p.text; sendLocal(); } });
            btn.textContent = p.label;
            quickContainer.appendChild(btn);
        });
        tab0.appendChild(quickContainer);
        tab0.appendChild(questionInput);

        const sendBtn = kl.create('button', { class: 'klai-btn klai-btn-primary', onClick: () => sendLocal() }, [document.createTextNode('Send')]);
        const cancelLocalBtn = kl.create('button', { class: 'klai-btn klai-btn-muted', style: { display: 'none' }, onClick: () => abortActiveRequest() }, [document.createTextNode('Cancel')]);
        const clearLocalBtn = kl.create('button', { class: 'klai-btn klai-btn-muted', onClick: () => { kl.clearChildren(chatDiv); } }, [document.createTextNode('Clear')]);
        tab0.appendChild(sendBtn);
        tab0.appendChild(cancelLocalBtn);
        tab0.appendChild(clearLocalBtn);

        const chatDiv = kl.create('div', { class: 'klai-chat', id: 'klai-chat' });
        tab0.appendChild(chatDiv);

        // Tab 1: Free Web AI
        const tab1 = kl.create('div', { style: { display: 'none' } });
        tabContents.push(tab1);
        const qInput1 = kl.create('textarea', { class: 'klai-input', placeholder: 'Your question...' });
        tab1.appendChild(qInput1);
        const quickContainer1 = kl.create('div', { style: { margin: '8px 0' } });
        quickPrompts.forEach(p => {
            const btn = kl.create('button', { class: 'klai-btn', onClick: () => { qInput1.value = p.text; } });
            btn.textContent = p.label;
            quickContainer1.appendChild(btn);
        });
        tab1.appendChild(quickContainer1);
        WEB_PROVIDERS.forEach(p => {
            const btn = kl.create('button', { class: 'klai-btn klai-btn-primary', onClick: () => { copyAndOpen(p.url, qInput1.value); } });
            btn.textContent = `Copy & Open ${p.name}`;
            tab1.appendChild(btn);
        });
        const copyOnlyBtn = kl.create('button', { class: 'klai-btn', onClick: () => { copyPrompt(qInput1.value); } });
        copyOnlyBtn.textContent = 'Copy Prompt Only';
        tab1.appendChild(copyOnlyBtn);

        // Tab 2: Free API Key
        const tab2 = kl.create('div', { style: { display: 'none' } });
        tabContents.push(tab2);
        const providerSelect = kl.create('select', { class: 'klai-select', id: 'klai-provider-select' }, [
            kl.create('option', { value: 'groq' }, [document.createTextNode('Groq (Free Tier – Llama 3.3 70B)')]),
            kl.create('option', { value: 'gemini' }, [document.createTextNode('Google Gemini (Free Tier – Gemini 2.5 Flash)')])
        ]);
        tab2.appendChild(providerSelect);
        const keyInput = kl.create('input', { type: 'password', class: 'klai-input', placeholder: 'Paste your own free Groq or Gemini API key...' });
        let storedKey = '';
        try { storedKey = localStorage.getItem('kl_ai_byok_v1') || ''; } catch (_) {}
        if (storedKey) keyInput.value = storedKey;
        tab2.appendChild(keyInput);
        const keyLinks = kl.create('div', { style: { fontSize: '11.5px', color: '#94a3b8', margin: '4px 0 6px' } }, [
            document.createTextNode('Get your own free key: '),
            kl.create('a', { href: 'https://console.groq.com/keys', target: '_blank', rel: 'noopener noreferrer', style: { color: '#fbbf24' } }, [document.createTextNode('Groq Free Key')]),
            document.createTextNode(' \u2022 '),
            kl.create('a', { href: 'https://aistudio.google.com/apikey', target: '_blank', rel: 'noopener noreferrer', style: { color: '#fbbf24' } }, [document.createTextNode('Google Gemini Free Key')]),
            document.createTextNode(' (saved locally on your PC only).')
        ]);
        tab2.appendChild(keyLinks);
        const saveKeyBtn = kl.create('button', {
            class: 'klai-btn klai-btn-primary',
            onClick: () => { try { localStorage.setItem('kl_ai_byok_v1', keyInput.value.trim()); kl.toast('Key saved'); } catch (_) { kl.toast('Failed to save key'); } }
        }, [document.createTextNode('Save Key')]);
        const clearKeyBtn = kl.create('button', {
            class: 'klai-btn',
            onClick: () => { try { localStorage.removeItem('kl_ai_byok_v1'); keyInput.value = ''; kl.toast('Key cleared'); } catch (_) { kl.toast('Failed to clear key'); } }
        }, [document.createTextNode('Clear Key')]);
        tab2.appendChild(saveKeyBtn);
        tab2.appendChild(clearKeyBtn);

        const apiChatDiv = kl.create('div', { class: 'klai-chat', id: 'klai-api-chat' });
        tab2.appendChild(apiChatDiv);
        const apiQuestion = kl.create('textarea', { class: 'klai-input', placeholder: 'Ask the AI...' });
        tab2.appendChild(apiQuestion);
        const apiSendBtn = kl.create('button', { class: 'klai-btn klai-btn-primary', onClick: () => sendAPI() }, [document.createTextNode('Send')]);
        const cancelApiBtn = kl.create('button', { class: 'klai-btn klai-btn-muted', style: { display: 'none' }, onClick: () => abortActiveRequest() }, [document.createTextNode('Cancel')]);
        const clearApiBtn = kl.create('button', { class: 'klai-btn klai-btn-muted', onClick: () => { kl.clearChildren(apiChatDiv); } }, [document.createTextNode('Clear')]);
        tab2.appendChild(apiSendBtn);
        tab2.appendChild(cancelApiBtn);
        tab2.appendChild(clearApiBtn);

        tabContents.forEach(c => body.appendChild(c));

        let scanSeq = 0;
        function updateStatus() {
            const mySeq = ++scanSeq;
            statusDiv.textContent = 'Scanning local AI servers...';
            const probes = [
                kl.fetchWithTimeout(ENDPOINTS.OLLAMA_TAGS, {}, CONFIG.PROBE_TIMEOUT_MS, ALLOWED_LOCAL_ORIGINS)
                    .then(r => (r.ok ? r.json() : null))
                    .then(d => (d && Array.isArray(d.models) && d.models.length > 0 ? { type: 'ollama', label: 'Ollama', models: d.models.map(m => m.name).filter(Boolean) } : null))
                    .catch(() => null),
                kl.fetchWithTimeout(ENDPOINTS.LMSTUDIO_MODELS, {}, CONFIG.PROBE_TIMEOUT_MS, ALLOWED_LOCAL_ORIGINS)
                    .then(r => (r.ok ? r.json() : null))
                    .then(d => (d && Array.isArray(d.data) && d.data.length > 0 ? { type: 'lmstudio', label: 'LM Studio', models: d.data.map(m => m.id).filter(Boolean) } : null))
                    .catch(() => null),
                kl.fetchWithTimeout(ENDPOINTS.JAN_MODELS, {}, CONFIG.PROBE_TIMEOUT_MS, ALLOWED_LOCAL_ORIGINS)
                    .then(r => (r.ok ? r.json() : null))
                    .then(d => (d && Array.isArray(d.data) && d.data.length > 0 ? { type: 'jan', label: 'Jan', models: d.data.map(m => m.id).filter(Boolean) } : null))
                    .catch(() => null)
            ];

            Promise.allSettled(probes).then(results => {
                if (mySeq !== scanSeq) return;
                const detections = results
                    .filter(r => r.status === 'fulfilled' && r.value && r.value.models.length > 0)
                    .map(r => r.value);

                kl.clearChildren(modelSelect);
                kl.clearChildren(statusDiv);
                if (detections.length === 0) {
                    modelSelect.dataset.type = '';
                    statusDiv.appendChild(kl.create('span', { style: { color: '#fbbf24', fontWeight: '700' } }, [document.createTextNode('No local AI server detected on this PC.')]));
                    statusDiv.appendChild(document.createElement('br'));
                    statusDiv.appendChild(kl.create('span', { style: { fontSize: '12px', color: '#94a3b8' } }, [
                        document.createTextNode('Running Ollama or LM Studio? Start it locally and click Re-Scan \u2014 or switch to '),
                        kl.create('strong', {}, [document.createTextNode('Free Web AI')]),
                        document.createTextNode(' (zero setup) or '),
                        kl.create('strong', {}, [document.createTextNode('Free API Key')]),
                        document.createTextNode('.')
                    ]));
                    const emptyOpt = kl.create('option', { value: '' }, [document.createTextNode('-- No local models detected --')]);
                    modelSelect.appendChild(emptyOpt);
                    return;
                }

                const totalModels = detections.reduce((sum, d) => sum + d.models.length, 0);
                const names = detections.map(d => d.label).join(' + ');
                statusDiv.appendChild(kl.create('span', { style: { color: '#34d399', fontWeight: '700' } }, [
                    document.createTextNode(`\u2713 ${names} Detected (${totalModels} local model${totalModels > 1 ? 's' : ''}) \u2014 100% Offline`)
                ]));

                detections.forEach(det => {
                    det.models.forEach(m => {
                        const opt = kl.create('option', { value: m }, [document.createTextNode(detections.length > 1 ? `[${det.label}] ${m}` : m)]);
                        opt.dataset.type = det.type;
                        modelSelect.appendChild(opt);
                    });
                });
                modelSelect.dataset.type = detections[0].type;
            });
        }

        updateStatus();

        const rescanBtn = kl.create('button', { class: 'klai-btn', onClick: updateStatus }, [document.createTextNode('Re-Scan Device AIs')]);
        tab0.appendChild(rescanBtn);

        let isSendingLocal = false;
        async function sendLocal() {
            if (isSendingLocal) { kl.toast('Local AI request already in progress'); return; }
            const model = modelSelect.value;
            const selectedOpt = modelSelect.selectedOptions && modelSelect.selectedOptions[0];
            const aiType = (selectedOpt && selectedOpt.dataset && selectedOpt.dataset.type) || modelSelect.dataset.type;
            if (!model || !aiType) { kl.toast('No local AI model selected'); return; }

            const userMsg = questionInput.value.trim();
            if (!userMsg) { kl.toast('Enter a question'); return; }

            const systemPrompt = buildSystemPrompt();
            appendChatMsg(chatDiv, 'user', userMsg);
            questionInput.value = '';

            let url, payload;
            if (aiType === 'ollama') {
                url = ENDPOINTS.OLLAMA_CHAT;
                payload = { model, stream: false, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMsg }] };
            } else {
                url = aiType === 'lmstudio' ? ENDPOINTS.LMSTUDIO_CHAT : ENDPOINTS.JAN_CHAT;
                payload = { model, stream: false, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMsg }] };
            }

            isSendingLocal = true;
            sendBtn.disabled = true;
            sendBtn.textContent = 'Thinking...';
            cancelLocalBtn.style.display = 'inline-block';
            abortActiveRequest();
            activeAbortController = new AbortController();

            try {
                const resp = await kl.requestJson(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                }, CONFIG.LOCAL_REQ_TIMEOUT_MS, activeAbortController.signal, ALLOWED_LOCAL_ORIGINS);

                let reply = '';
                if (resp.choices && resp.choices[0]) {
                    reply = resp.choices[0].message?.content || resp.choices[0].message?.text || resp.choices[0].text || '';
                } else if (resp.message) {
                    reply = resp.message.content || '';
                }
                appendChatMsg(chatDiv, 'ai', reply || 'No response from local AI.');
            } catch (e) {
                const msg = e && e.name === 'AbortError' ? 'Request timed out or cancelled.' : `Error contacting local AI: ${e.message || e}`;
                appendChatMsg(chatDiv, 'ai', msg);
            } finally {
                isSendingLocal = false;
                activeAbortController = null;
                sendBtn.disabled = false;
                sendBtn.textContent = 'Send';
                cancelLocalBtn.style.display = 'none';
            }
        }

        function copyPrompt(extraQuestion) {
            let prompt = buildSystemPrompt();
            if (extraQuestion && extraQuestion.trim()) prompt += `\n\nUser Question:\n${extraQuestion.trim()}`;
            kl.copyText(prompt).then(ok => kl.toast(ok ? 'Prompt copied' : 'Copy failed'));
        }

        function copyAndOpen(url, extraQuestion) {
            const safeUrl = validateUrlOrigin(url, ALLOWED_WEB_ORIGINS);
            copyPrompt(extraQuestion);
            window.open(safeUrl, '_blank', 'noopener,noreferrer');
        }

        let isSendingApi = false;
        async function sendAPI() {
            if (isSendingApi) { kl.toast('API request already in progress'); return; }
            const provider = providerSelect.value;
            const apiKey = keyInput.value.trim();
            if (!apiKey) { kl.toast('Enter API key'); return; }
            const userMsg = apiQuestion.value.trim();
            if (!userMsg) { kl.toast('Enter a question'); return; }

            const systemPrompt = buildSystemPrompt();
            appendChatMsg(apiChatDiv, 'user', userMsg);
            apiQuestion.value = '';

            let endpoint, payload, headers;
            if (provider === 'groq') {
                endpoint = ENDPOINTS.GROQ_CHAT;
                payload = {
                    model: 'llama-3.3-70b-versatile',
                    messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userMsg }]
                };
                headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` };
            } else {
                endpoint = ENDPOINTS.GEMINI_CHAT;
                payload = {
                    systemInstruction: { parts: [{ text: systemPrompt }] },
                    contents: [{ role: 'user', parts: [{ text: userMsg }] }]
                };
                headers = { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey };
            }

            isSendingApi = true;
            apiSendBtn.disabled = true;
            apiSendBtn.textContent = 'Thinking...';
            cancelApiBtn.style.display = 'inline-block';
            abortActiveRequest();
            activeAbortController = new AbortController();

            try {
                const resp = await kl.requestJson(endpoint, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(payload)
                }, CONFIG.API_REQ_TIMEOUT_MS, activeAbortController.signal, ALLOWED_API_ORIGINS);

                let reply = '';
                if (provider === 'groq') {
                    if (resp.choices && resp.choices[0] && resp.choices[0].message) {
                        reply = resp.choices[0].message.content || '';
                    }
                } else {
                    const parts = resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts;
                    if (Array.isArray(parts) && parts[0]) reply = parts[0].text || '';
                }
                appendChatMsg(apiChatDiv, 'ai', reply || 'No response');
            } catch (e) {
                const msg = e && e.name === 'AbortError' ? 'Request timed out or cancelled.' : `Error: ${e.message || e}`;
                appendChatMsg(apiChatDiv, 'ai', msg);
            } finally {
                isSendingApi = false;
                activeAbortController = null;
                apiSendBtn.disabled = false;
                apiSendBtn.textContent = 'Send';
                cancelApiBtn.style.display = 'none';
            }
        }
    };
})();
