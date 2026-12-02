;(function(){
    // Utility functions
    const kl = {
        qs: s=>document.querySelector(s),
        qsa: s=>Array.from(document.querySelectorAll(s)),
        create: (tag, attrs={}, children=[])=>{
            const el=document.createElement(tag);
            Object.entries(attrs).forEach(([k,v])=>{
                if(k==='class') el.className=v;
                else if(k==='style') Object.assign(el.style,v);
                else if(k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(),v);
                else if(k==='checked') el.checked=!!v;
                else el.setAttribute(k,v);
            });
            children.forEach(c=> el.appendChild(c));
            return el;
        },
        escapeHTML: str=>String(str).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),
        toast: (msg)=>{
            const toast = kl.create('div',{class:'klai-toast',style:{position:'fixed',bottom:'80px',right:'16px',background:'#11192b',color:'#f8fafc',padding:'8px 12px',borderRadius:'4px',zIndex:99999}});
            toast.textContent=msg;
            document.body.appendChild(toast);
            setTimeout(()=>{toast.remove();},3000);
        },
        fetchWithTimeout: (url,opts,timeout=1500)=>{
            const controller=new AbortController();
            const id=setTimeout(()=>controller.abort(),timeout);
            return fetch(url,{...opts,signal:controller.signal}).finally(()=>clearTimeout(id));
        },
        scrubPath: (text)=>{
            // Replace Windows user paths
            text = text.replace(/C:\\Users\\[^\\]+/gi,'C:\\Users\\<USER>');
            // Mask emails
            text = text.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,'[email masked]');
            // Mask SSNs (simple pattern)
            text = text.replace(/\b\d{3}-\d{2}-\d{4}\b/g,'[ssn masked]');
            return text;
        },
        getContext: ()=>{
            let ctx = '';
            const script = document.getElementById('kl-ai-context');
            if(script && script.type==='text/plain'){
                ctx = script.textContent.trim();
            }else if(window.__KL_AI_CONTEXT__){
                ctx = String(window.__KL_AI_CONTEXT__).trim();
            }else{
                // fallback: title + headings
                const title = document.title;
                const headings = kl.qsa('h1, h2, h3').map(h=>h.innerText).join(' | ');
                ctx = `Title: ${title}\nHeadings: ${headings}`;
            }
            return ctx;
        },
        getScreenSummary: ()=>{
            const drawerEl = document.getElementById('klai-drawer');
            const prevDisp = drawerEl ? drawerEl.style.display : null;
            if(drawerEl) drawerEl.style.display = 'none';
            let text = '';
            try { text = (document.body.innerText || document.body.textContent || '').replace(/\s+/g,' ').trim(); } catch(e) {}
            if(drawerEl && prevDisp !== null) drawerEl.style.display = prevDisp;
            return text.slice(0,1800);
        }
    };

    // Insert CSS
    const style = kl.create('style',{},[document.createTextNode(`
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
        .klai-drawer-tabs{
            display:flex;gap:4px;
        }
        .klai-tab{
            padding:4px 8px;cursor:pointer;border-radius:4px;
            background:#060912;color:#94a3b8;
        }
        .klai-tab.active{
            background:#11192b;color:#fbbf24;
        }
        .klai-drawer-body{
            flex:1;overflow:auto;padding:12px;
        }
        .klai-badge{
            background:#10b981;color:#f8fafc;padding:2px 6px;
            border-radius:4px;font-size:0.8rem;margin-bottom:8px;display:inline-block;
        }
        .klai-checkbox{
            margin-right:6px;
        }
        .klai-select{
            width:100%;padding:4px;margin:4px 0;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;border-radius:4px;
        }
        .klai-input{
            width:100%;padding:6px;margin:4px 0;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;border-radius:4px;
        }
        .klai-btn{
            background:#f59e0b;color:#11192b;padding:6px 12px;border:none;border-radius:4px;margin:4px 2px;cursor:pointer;
        }
        .klai-btn-primary{
            background:#10b981;color:#11192b;
        }
        .klai-chat{
            display:flex;flex-direction:column;gap:8px;
        }
        .klai-msg{
            padding:6px 10px;border-radius:6px;max-width:90%;
        }
        .klai-msg.user{
            align-self:flex-end;background:#f59e0b;color:#11192b;
        }
        .klai-msg.ai{
            align-self:flex-start;background:#11192b;color:#f8fafc;border:1px solid #94a3b8;
        }
        .klai-toast{
            animation:klai-fadein .2s;
        }
        @keyframes klai-fadein{from{opacity:0;}to{opacity:1;}}
    `)]));
    document.head.appendChild(style);

    // Floating button
    const floatBtn = kl.create('div',{class:'klai-float-btn',title:'AI Connect'},[document.createTextNode('✨ AI Connect')]);
    document.body.appendChild(floatBtn);

    // Drawer element (created once)
    let drawer = null;
    const openDrawer = ()=>{
        if(drawer) {drawer.style.display='flex'; return;}
        drawer = kl.create('div',{id:'klai-drawer',class:'klai-drawer'},[
            // Header with tabs and close
            kl.create('div',{class:'klai-drawer-header'},[
                kl.create('div',{class:'klai-drawer-tabs'},[
                    kl.create('div',{class:'klai-tab active',id:'klai-tab-0'},[document.createTextNode('On-Device AI')]),
                    kl.create('div',{class:'klai-tab',id:'klai-tab-1'},[document.createTextNode('Free Web AI')]),
                    kl.create('div',{class:'klai-tab',id:'klai-tab-2'},[document.createTextNode('Free API Key')])
                ]),
                kl.create('div',{style:{cursor:'pointer'} ,onClick:()=>{drawer.style.display='none';}},[document.createTextNode('✖')])
            ]),
            // Body container
            kl.create('div',{class:'klai-drawer-body',id:'klai-drawer-body'},[])
        ]);
        document.body.appendChild(drawer);
        initDrawer();
    };
    floatBtn.addEventListener('click',openDrawer);

    // Drawer initialization
    const initDrawer = ()=>{
        const body = kl.qs('#klai-drawer-body');
        const tabs = kl.qsa('.klai-tab');
        const tabContents = [];

        // Helper to switch tabs
        const switchTab = (idx)=>{
            tabs.forEach((t,i)=>{t.classList.toggle('active',i===idx);});
            tabContents.forEach((c,i)=>{c.style.display=i===idx?'block':'none';});
        };
        tabs.forEach((t,i)=>t.addEventListener('click',()=>switchTab(i)));

        // Load context
        const context = kl.getContext();
        const appNameMatch = /#\s*(.+)/.exec(context);
        const appName = appNameMatch ? appNameMatch[1].trim() : 'KestrelLock App';
        const badge = kl.create('div',{class:'klai-badge'},[document.createTextNode(`Product Brain Loaded: ${appName}`)]);
        body.appendChild(badge);

        // Checkboxes
        const scrubCheckbox = kl.create('label',{class:'klai-opt-lbl'},[
            kl.create('input',{type:'checkbox',class:'klai-checkbox',checked:true}),
            document.createTextNode(' Scrub PC & Username paths before sharing')
        ]);
        const screenCheckbox = kl.create('label',{class:'klai-opt-lbl'},[
            kl.create('input',{type:'checkbox',class:'klai-checkbox',checked:true}),
            document.createTextNode(' Include current screen summary')
        ]);
        body.appendChild(scrubCheckbox);
        body.appendChild(screenCheckbox);

        // Tab 0: On-Device AI
        const tab0 = kl.create('div',{style:{display:'block'}});
        tabContents.push(tab0);
        // Status area
        const statusDiv = kl.create('div',{style:{margin:'8px 0'}});
        tab0.appendChild(statusDiv);
        // Model selector placeholder
        const modelSelect = kl.create('select',{class:'klai-select',id:'klai-model-select'});
        tab0.appendChild(modelSelect);
        // Quick prompts
        const quickContainer = kl.create('div',{style:{margin:'8px 0'}});
        const quickPrompts = [
            {label:'Explain this screen',text:'Explain this screen'},
            {label:'Check for risks / issues',text:'Check for risks / issues'},
            {label:'Walk me through step-by-step',text:'Walk me through step-by-step'}
        ];
        quickPrompts.forEach(p=>{
            const btn=kl.create('button',{class:'klai-btn',onClick:()=>{questionInput.value=p.text; sendLocal();}});
            btn.textContent=p.label;
            quickContainer.appendChild(btn);
        });
        tab0.appendChild(quickContainer);
        // Question input
        const questionInput = kl.create('textarea',{class:'klai-input',placeholder:'Ask a question...'});
        tab0.appendChild(questionInput);
        // Send button
        const sendBtn = kl.create('button',{class:'klai-btn klai-btn-primary',onClick:sendLocal},[document.createTextNode('Send')]);
        tab0.appendChild(sendBtn);
        // Chat area
        const chatDiv = kl.create('div',{class:'klai-chat',id:'klai-chat'});
        tab0.appendChild(chatDiv);

        // Tab 1: Free Web AI
        const tab1 = kl.create('div',{style:{display:'none'}});
        tabContents.push(tab1);
        const qInput1 = kl.create('textarea',{class:'klai-input',placeholder:'Your question...'});
        tab1.appendChild(qInput1);
        const quickContainer1 = kl.create('div',{style:{margin:'8px 0'}});
        quickPrompts.forEach(p=>{
            const btn=kl.create('button',{class:'klai-btn',onClick:()=>{qInput1.value=p.text;}});
            btn.textContent=p.label;
            quickContainer1.appendChild(btn);
        });
        tab1.appendChild(quickContainer1);
        const providers = [
            {name:'ChatGPT (Free)',url:'https://chatgpt.com/'},
            {name:'Google Gemini (Free)',url:'https://gemini.google.com/'},
            {name:'Claude (Free)',url:'https://claude.ai/'},
            {name:'Perplexity (Free)',url:'https://www.perplexity.ai/'}
        ];
        providers.forEach(p=>{
            const btn=kl.create('button',{class:'klai-btn klai-btn-primary',onClick:()=>{copyAndOpen(p.url,qInput1.value);}});
            btn.textContent=`Copy & Open ${p.name}`;
            tab1.appendChild(btn);
        });
        const copyOnlyBtn = kl.create('button',{class:'klai-btn',onClick:()=>{copyPrompt(qInput1.value);}});
        copyOnlyBtn.textContent='Copy Prompt Only';
        tab1.appendChild(copyOnlyBtn);

        // Tab 2: Free API Key
        const tab2 = kl.create('div',{style:{display:'none'}});
        tabContents.push(tab2);
        const providerSelect = kl.create('select',{class:'klai-select',id:'klai-provider-select'});
        providerSelect.innerHTML=`<option value="groq">Groq (Free Tier – Llama 3.3 70B)</option><option value="gemini">Google Gemini (Free Tier – Gemini 2.5 Flash)</option>`;
        tab2.appendChild(providerSelect);
        const keyInput = kl.create('input',{type:'password',class:'klai-input',placeholder:'Paste your own free Groq or Gemini API key...'});
        let storedKey = '';
        try { storedKey = localStorage.getItem('kl_ai_byok_v1') || ''; } catch(e) {}
        if(storedKey) keyInput.value=storedKey;
        tab2.appendChild(keyInput);
        const keyLinks = kl.create('div',{style:{fontSize:'11.5px',color:'#94a3b8',margin:'4px 0 6px'}},[]);
        keyLinks.innerHTML = 'Get your own free key: <a href="https://console.groq.com/keys" target="_blank" style="color:#fbbf24;">Groq Free Key</a> &bull; <a href="https://aistudio.google.com/apikey" target="_blank" style="color:#fbbf24;">Google Gemini Free Key</a> (saved locally on your PC only).';
        tab2.appendChild(keyLinks);
        const saveKeyBtn = kl.create('button',{class:'klai-btn klai-btn-primary',onClick:()=>{try{localStorage.setItem('kl_ai_byok_v1',keyInput.value.trim());kl.toast('Key saved');}catch(e){kl.toast('Failed to save key');}}},[document.createTextNode('Save Key')]);
        const clearKeyBtn = kl.create('button',{class:'klai-btn',onClick:()=>{try{localStorage.removeItem('kl_ai_byok_v1');keyInput.value='';kl.toast('Key cleared');}catch(e){kl.toast('Failed to clear key');}}},[document.createTextNode('Clear Key')]);
        tab2.appendChild(saveKeyBtn);
        tab2.appendChild(clearKeyBtn);
        const apiChatDiv = kl.create('div',{class:'klai-chat',id:'klai-api-chat'});
        tab2.appendChild(apiChatDiv);
        const apiQuestion = kl.create('textarea',{class:'klai-input',placeholder:'Ask the AI...'});
        tab2.appendChild(apiQuestion);
        const apiSendBtn = kl.create('button',{class:'klai-btn klai-btn-primary',onClick:()=>{sendAPI();}},[document.createTextNode('Send')]);
        tab2.appendChild(apiSendBtn);

        // Append tabs to body
        tabContents.forEach(c=>body.appendChild(c));

        // Functions
        function updateStatus(){
            statusDiv.textContent='Scanning local AI servers...';
            const detections=[];
            // Ollama
            kl.fetchWithTimeout('http://127.0.0.1:11434/api/tags')
                .then(r=>r.ok? r.json():null)
                .then(data=>{
                    if(data && data.models){
                        detections.push({type:'ollama',models:data.models.map(m=>m.name)});
                    }
                }).catch(()=>{})
                .finally(()=>probeLMStudio());
            function probeLMStudio(){
                kl.fetchWithTimeout('http://127.0.0.1:1234/v1/models')
                    .then(r=>r.ok? r.json():null)
                    .then(data=>{
                        if(data && data.data){
                            detections.push({type:'lmstudio',models:data.data.map(m=>m.id)});
                        }
                    }).catch(()=>{})
                    .finally(()=>probeJan());
            }
            function probeJan(){
                kl.fetchWithTimeout('http://127.0.0.1:1337/v1/models')
                    .then(r=>r.ok? r.json():null)
                    .then(data=>{
                        if(data && data.data){
                            detections.push({type:'jan',models:data.data.map(m=>m.id)});
                        }
                    }).catch(()=>{})
                    .finally(()=>finalizeDetections());
            }
            function finalizeDetections(){
                if(detections.length===0){
                    statusDiv.innerHTML='<span style="color:#fbbf24;font-weight:700;">No local AI server detected on this PC.</span><br><span style="font-size:12px;color:#94a3b8;">Running Ollama or LM Studio? Start it locally and click Re-Scan — or switch to <strong>Free Web AI</strong> (zero setup) or <strong>Free API Key</strong>.</span>';
                    modelSelect.innerHTML='<option value="">-- No local models detected --</option>';
                }else{
                    const det = detections[0];
                    statusDiv.innerHTML=`<span style="color:#34d399;font-weight:700;">&#10003; ${det.type.charAt(0).toUpperCase()+det.type.slice(1)} Detected (${det.models.length} local model${det.models.length>1?'s':''}) — 100% Offline</span>`;
                    modelSelect.innerHTML=det.models.map(m=>`<option value="${kl.escapeHTML(m)}">${kl.escapeHTML(m)}</option>`).join('');
                    modelSelect.dataset.type=det.type;
                }
            }
        }

        // Initial scan
        updateStatus();

        // Rescan button
        const rescanBtn = kl.create('button',{class:'klai-btn',onClick:updateStatus},[document.createTextNode('Re-Scan Device AIs')]);
        tab0.appendChild(rescanBtn);

        // Send to local AI
        function sendLocal(){
            const model = modelSelect.value;
            const aiType = modelSelect.dataset.type;
            if(!model || !aiType){
                kl.toast('No local AI model selected');
                return;
            }
            const userMsg = questionInput.value.trim();
            if(!userMsg){
                kl.toast('Enter a question');
                return;
            }
            // Build system prompt
            let systemPrompt = context;
            if(screenCheckbox.querySelector('input').checked){
                let screen = kl.getScreenSummary();
                if(scrubCheckbox.querySelector('input').checked){
                    screen = kl.scrubPath(screen);
                }
                systemPrompt += `\n\nScreen Summary:\n${screen}`;
            }
            // Render user message
            renderChatMessage('user',userMsg);
            // Prepare request
            let url, payload;
            if(aiType==='ollama'){
                url='http://127.0.0.1:11434/api/chat';
                payload={model, stream:false, messages:[
                    {role:'system',content:systemPrompt},
                    {role:'user',content:userMsg}
                ]};
            }else{
                // LM Studio or Jan use OpenAI compatible endpoint
                url=`http://127.0.0.1:${aiType==='lmstudio'?1234:1337}/v1/chat/completions`;
                payload={model, stream:false, messages:[
                    {role:'system',content:systemPrompt},
                    {role:'user',content:userMsg}
                ]};
            }
            fetch(url,{
                method:'POST',
                headers:{'Content-Type':'application/json'},
                body:JSON.stringify(payload)
            }).then(r=>r.json()).then(resp=>{
                let reply='';
                if(resp.choices && resp.choices[0]){
                    reply = resp.choices[0].message?.content || resp.choices[0].message?.text || resp.choices[0].text || '';
                }else if(resp.message){
                    reply = resp.message.content;
                }
                renderChatMessage('ai',reply);
            }).catch(e=>{
                renderChatMessage('ai','Error contacting local AI: '+e.message);
            });
        }

        function renderChatMessage(role,content){
            const msgDiv=kl.create('div',{class:`klai-msg ${role}`});
            msgDiv.innerHTML=kl.escapeHTML(content).replace(/\n/g,'<br>');
            chatDiv.appendChild(msgDiv);
            chatDiv.scrollTop=chatDiv.scrollHeight;
        }

        // Copy & Open for free web AI
        function copyPrompt(extraQuestion){
            let prompt = context;
            if(screenCheckbox.querySelector('input').checked){
                let screen = kl.getScreenSummary();
                if(scrubCheckbox.querySelector('input').checked){
                    screen = kl.scrubPath(screen);
                }
                prompt += `\n\nScreen Summary:\n${screen}`;
            }
            if(extraQuestion) prompt += `\n\nUser Question:\n${extraQuestion}`;
            navigator.clipboard.writeText(prompt).then(()=>kl.toast('Prompt copied')).catch(()=>kl.toast('Copy failed'));
        }
        function copyAndOpen(url,extraQuestion){
            copyPrompt(extraQuestion);
            window.open(url,'_blank');
        }

        // Send to API key provider
        function sendAPI(){
            const provider = providerSelect.value;
            const apiKey = keyInput.value.trim();
            if(!apiKey){
                kl.toast('Enter API key');
                return;
            }
            const userMsg = apiQuestion.value.trim();
            if(!userMsg){
                kl.toast('Enter a question');
                return;
            }
            // Build system prompt
            let systemPrompt = context;
            if(screenCheckbox.querySelector('input').checked){
                let screen = kl.getScreenSummary();
                if(scrubCheckbox.querySelector('input').checked){
                    screen = kl.scrubPath(screen);
                }
                systemPrompt += `\n\nScreen Summary:\n${screen}`;
            }
            // Render user message
            renderAPIChat('user',userMsg);
            let endpoint, payload, headers;
            if(provider==='groq'){
                endpoint='https://api.groq.com/openai/v1/chat/completions';
                payload={model:'llama-3.3-70b-versatile',messages:[
                    {role:'system',content:systemPrompt},
                    {role:'user',content:userMsg}
                ]};
                headers={'Content-Type':'application/json','Authorization':`Bearer ${apiKey}`};
            }else{
                // Gemini REST API uses top-level systemInstruction + user contents
                endpoint=`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
                payload={
                    systemInstruction:{parts:[{text:systemPrompt}]},
                    contents:[{role:'user',parts:[{text:userMsg}]}]
                };
                headers={'Content-Type':'application/json'};
            }
            fetch(endpoint,{
                method:'POST',
                headers,
                body:JSON.stringify(payload)
            }).then(r=>r.json()).then(resp=>{
                let reply='';
                if(provider==='groq'){
                    if(resp.choices && resp.choices[0]) reply = resp.choices[0].message.content;
                }else{
                    if(resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts[0]){
                        reply = resp.candidates[0].content.parts[0].text;
                    }
                }
                renderAPIChat('ai',reply||'No response');
            }).catch(e=>{
                renderAPIChat('ai','Error: '+e.message);
            });
        }
        function renderAPIChat(role,content){
            const msgDiv=kl.create('div',{class:`klai-msg ${role}`});
            msgDiv.innerHTML=kl.escapeHTML(content).replace(/\n/g,'<br>');
            apiChatDiv.appendChild(msgDiv);
            apiChatDiv.scrollTop=apiChatDiv.scrollHeight;
        }
    };
})();