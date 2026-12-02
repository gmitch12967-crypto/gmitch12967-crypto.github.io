;(function(){
    const PREFIX = 'kl-sup';
    const css = `
        .${PREFIX}-fab{
            position:fixed;bottom:20px;right:20px;
            background:#0b1120;color:#fff;
            border:2px solid #fbbf24;
            border-radius:8px;padding:10px 16px;
            font-size:14px;cursor:pointer;
            z-index:99990;box-shadow:0 4px 12px rgba(0,0,0,.5);
            transition:background .2s;
        }
        .${PREFIX}-fab:hover{background:#1a2233;}
        .${PREFIX}-panel{
            position:fixed;bottom:-100%;right:20px;
            width:360px;max-height:80vh;
            background:#0b1120;color:#fff;
            border:2px solid #fbbf24;border-radius:8px;
            box-shadow:0 8px 24px rgba(0,0,0,.7);
            z-index:99990;overflow:hidden;
            display:flex;flex-direction:column;
            transition:bottom .4s cubic-bezier(.25,.8,.25,1);
        }
        .${PREFIX}-panel.${PREFIX}-open{bottom:20px;}
        .${PREFIX}-header{
            padding:12px 16px;border-bottom:1px solid #222;
            display:flex;flex-direction:column;position:relative;
        }
        .${PREFIX}-title{font-size:16px;font-weight:600;margin:0;}
        .${PREFIX}-subtitle{font-size:12px;color:#bbb;margin:2px 0 0;}
        .${PREFIX}-close{
            position:absolute;top:8px;right:8px;
            background:none;border:none;color:#fbbf24;
            font-size:18px;cursor:pointer;
        }
        .${PREFIX}-tabs{
            display:flex;border-bottom:1px solid #222;
        }
        .${PREFIX}-tab{
            flex:1;padding:8px 0;
            text-align:center;cursor:pointer;
            font-size:14px;color:#bbb;
        }
        .${PREFIX}-tab.${PREFIX}-active{
            background:#1a2233;color:#fbbf24;
            font-weight:600;
        }
        .${PREFIX}-content{flex:1;overflow-y:auto;padding:12px 16px;}
        .${PREFIX}-search{
            width:100%;box-sizing:border-box;padding:8px 10px;
            margin-bottom:12px;border:1px solid #334155;
            border-radius:6px;background:#1a2233;color:#fff;
        }
        .${PREFIX}-accordion{margin-bottom:8px;border:1px solid #222;border-radius:4px;}
        .${PREFIX}-acc-header{
            padding:8px;cursor:pointer;
            background:#1a2233;display:flex;justify-content:space-between;
        }
        .${PREFIX}-acc-header:hover{background:#2a3344;}
        .${PREFIX}-acc-body{display:none;padding:8px;background:#0b1120;font-size:13px;line-height:1.4;}
        .${PREFIX}-acc-body.${PREFIX}-show{display:block;}
        .${PREFIX}-btn{
            display:block;width:100%;padding:8px;margin-top:12px;
            background:#fbbf24;color:#0b1120;border:none;
            border-radius:4px;cursor:pointer;font-weight:600;
        }
        .${PREFIX}-form-group{margin-bottom:12px;}
        .${PREFIX}-label{display:block;font-size:13px;margin-bottom:4px;color:#bbb;}
        .${PREFIX}-input,.${PREFIX}-select,.${PREFIX}-textarea{
            width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid #334155;
            border-radius:6px;background:#1a2233;color:#fff;
            font-size:13px;
        }
        .${PREFIX}-textarea{resize:vertical;height:80px;}
        .${PREFIX}-action-btn{
            display:flex;width:100%;box-sizing:border-box;justify-content:center;align-items:center;
            padding:9px 12px;margin-top:8px;
            background:#fbbf24;color:#0b1120;
            border:none;border-radius:6px;cursor:pointer;
            font-weight:700;font-size:13px;
        }
        .${PREFIX}-action-btn:hover{opacity:.9;}
        .${PREFIX}-toast{
            position:fixed;bottom:80px;right:20px;
            background:#1a2233;color:#fff;padding:8px 12px;
            border-radius:4px;box-shadow:0 2px 6px rgba(0,0,0,.5);
            opacity:0;transition:opacity .3s;
            z-index:99995;
        }
        .${PREFIX}-toast.${PREFIX}-show{opacity:1;}
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    // FAB
    const fab = document.createElement('button');
    fab.className = `${PREFIX}-fab`;
    fab.textContent = '💬 Support';
    document.body.appendChild(fab);

    // Panel
    const panel = document.createElement('div');
    panel.className = `${PREFIX}-panel`;
    panel.innerHTML = `
        <div class="${PREFIX}-header">
            <h3 class="${PREFIX}-title">KestrelLock Support</h3>
            <p class="${PREFIX}-subtitle">Instant Offline Fixes & Engineering Tickets</p>
            <button class="${PREFIX}-close" aria-label="Close">&times;</button>
        </div>
        <div class="${PREFIX}-tabs">
            <div class="${PREFIX}-tab ${PREFIX}-active" data-tab="quick">Quick Fixes</div>
            <div class="${PREFIX}-tab" data-tab="ticket">Submit Ticket</div>
        </div>
        <div class="${PREFIX}-content" id="${PREFIX}-content"></div>
    `;
    document.body.appendChild(panel);

    const content = panel.querySelector(`#${PREFIX}-content`);
    const tabs = panel.querySelectorAll(`.${PREFIX}-tab`);
    const closeBtn = panel.querySelector(`.${PREFIX}-close`);

    // Toast
    const toast = document.createElement('div');
    toast.className = `${PREFIX}-toast`;
    toast.textContent = 'Copied! Paste into your email to support@kestrellock.com';
    document.body.appendChild(toast);
    const showToast = () => {
        toast.classList.add(`${PREFIX}-show`);
        setTimeout(()=>toast.classList.remove(`${PREFIX}-show`),2000);
    };

    // Data for FAQs
    const faqs = [
        {
            q: 'Windows SmartScreen ("Windows protected your PC")',
            a: `Click "More info" then "Run anyway". KestrelLock apps run 100% offline with zero telemetry; SmartScreen warns on all newly compiled indie executables until reputation builds.`
        },
        {
            q: 'App won\'t launch inside ZIP',
            a: `Right-click the downloaded .zip file → "Extract All..." into a normal folder first, then double-click the .exe.`
        },
        {
            q: 'Connecting tools to KestrelLock Care Pro',
            a: `Keep purchased Tool*_Standalone.zip files in Downloads and click "Auto-Scan" inside My Tools, or launch any standalone tool once to auto-register it for My Tools and Smart Assistant autofill.`
        },
        {
            q: 'Lost download link / Payhip receipt',
            a: `Open your original Payhip purchase confirmation email to re-download anytime, or email support@kestrellock.com with your order email.`
        },
        {
            q: 'Offline OCR, AES-256 Locker & Forensic Scrubber tips',
            a: `OCR uses Windows 10/11 built-in OCR (en-US); AES-256 .svlock files require your exact passphrase (zero cloud recovery); Forensic Scrubber saves a brand-new _CLEAN copy and never overwrites your original file.`
        },
        {
            q: '14-Day Refund Guarantee & perpetual licensing',
            a: `All KestrelLock apps are one-time perpetual licenses with zero subscriptions and include a 14-Day Satisfaction & Compatibility Guarantee. If an app won't run on Windows 10/11 or isn't the right fit, email support@kestrellock.com within 14 days with your Payhip order ID (or checkout email) for a fast fix or 100% refund back to your original payment method. Full details: kestrellock.com/terms.html#refund-policy`
        }
    ];

    // Render Quick Fixes
    function renderQuick(){
        content.innerHTML = '';
        const search = document.createElement('input');
        search.type='search';
        search.placeholder='Search FAQs...';
        search.className = `${PREFIX}-search`;
        content.appendChild(search);

        const accContainer = document.createElement('div');
        accContainer.id = `${PREFIX}-acc`;
        content.appendChild(accContainer);

        faqs.forEach((item,i)=>{
            const acc = document.createElement('div');
            acc.className = `${PREFIX}-accordion`;
            acc.dataset.index = i;

            const header = document.createElement('div');
            header.className = `${PREFIX}-acc-header`;
            header.textContent = item.q;
            const toggleIcon = document.createElement('span');
            toggleIcon.textContent = '+';
            header.appendChild(toggleIcon);
            acc.appendChild(header);

            const body = document.createElement('div');
            body.className = `${PREFIX}-acc-body`;
            body.textContent = item.a;
            acc.appendChild(body);

            header.addEventListener('click',()=>{
                const shown = body.classList.toggle(`${PREFIX}-show`);
                toggleIcon.textContent = shown ? '−' : '+';
            });
            accContainer.appendChild(acc);
        });

        const switchBtn = document.createElement('button');
        switchBtn.className = `${PREFIX}-btn`;
        switchBtn.textContent = 'Still need help? Submit a Bug / Support Ticket →';
        switchBtn.addEventListener('click',()=>activateTab('ticket'));
        content.appendChild(switchBtn);

        // Search filter
        search.addEventListener('input',()=>{
            const term = search.value.toLowerCase();
            accContainer.childNodes.forEach(acc=>{
                const text = acc.textContent.toLowerCase();
                acc.style.display = text.includes(term) ? '' : 'none';
            });
        });
    }

    // Render Ticket Form
    function renderTicket(){
        content.innerHTML = '';
        const form = document.createElement('div');

        const createGroup = (labelText, element) => {
            const grp = document.createElement('div');
            grp.className = `${PREFIX}-form-group`;
            const lbl = document.createElement('label');
            lbl.className = `${PREFIX}-label`;
            lbl.textContent = labelText;
            grp.appendChild(lbl);
            grp.appendChild(element);
            return grp;
        };

        const productSelect = document.createElement('select');
        productSelect.className = `${PREFIX}-select`;
        const products = [
            'KestrelLock Care Pro v3.0','KestrelLock Executive Suite','Forensic Doc Scrubber',
            'Executive Comp Modeler','Counsel Evidence Vault','Privacy Removal Hub',
            'Clean-Room Travel Briefcase','Offline Document OCR Scanner','AES-256 File Locker',
            'Smart Bulk File Renamer','Clipboard Privacy Guard','Other KestrelLock Tool'
        ];
        products.forEach(p=>{ const o=document.createElement('option'); o.value=o.textContent=p; productSelect.appendChild(o); });

        const issueSelect = document.createElement('select');
        issueSelect.className = `${PREFIX}-select`;
        ['Bug / App Error','Download / License Help','Feature Request','Billing / Refund','General Question']
            .forEach(i=>{ const o=document.createElement('option'); o.value=o.textContent=i; issueSelect.appendChild(o); });

        const windowsSelect = document.createElement('select');
        windowsSelect.className = `${PREFIX}-select`;
        ['Windows 11','Windows 10','Other'].forEach(w=>{ const o=document.createElement('option'); o.value=o.textContent=w; windowsSelect.appendChild(o); });

        const emailInput = document.createElement('input');
        emailInput.type='email';
        emailInput.className = `${PREFIX}-input`;
        emailInput.placeholder='you@example.com';

        const descArea = document.createElement('textarea');
        descArea.className = `${PREFIX}-textarea`;
        descArea.placeholder='Describe your issue in detail...';

        form.appendChild(createGroup('Product',productSelect));
        form.appendChild(createGroup('Issue Type',issueSelect));
        form.appendChild(createGroup('Windows Version',windowsSelect));
        form.appendChild(createGroup('Your Email',emailInput));
        form.appendChild(createGroup('Issue Description',descArea));

        const actions = document.createElement('div');
        const emailBtn = document.createElement('button');
        emailBtn.className = `${PREFIX}-action-btn`;
        emailBtn.textContent = '📧 Email Ticket to support@kestrellock.com';
        const copyBtn = document.createElement('button');
        copyBtn.className = `${PREFIX}-action-btn`;
        copyBtn.textContent = '📋 Copy Ticket (for Gmail/Webmail)';

        actions.appendChild(emailBtn);
        actions.appendChild(copyBtn);
        form.appendChild(actions);
        content.appendChild(form);

        const buildTicket = () => {
            const product = productSelect.value;
            const issue = issueSelect.value;
            const win = windowsSelect.value;
            const email = emailInput.value.trim() || 'N/A';
            const desc = descArea.value.trim() || 'N/A';
            const page = location.href;
            const ts = new Date().toISOString();
            const subject = `[KestrelLock Support Ticket — ${product}]`;
            const body = `Product: ${product}
Issue Type: ${issue}
Windows Version: ${win}
Customer Email: ${email}
Page URL: ${page}
Timestamp (UTC): ${ts}

Description:
${desc}`;
            return {subject,body};
        };

        emailBtn.addEventListener('click',()=>{
            const {subject,body}=buildTicket();
            const mailto = `mailto:support@kestrellock.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            window.location.href = mailto;
        });

        copyBtn.addEventListener('click',()=>{
            const {subject,body}=buildTicket();
            const full = `To: support@kestrellock.com
Subject: ${subject}

${body}`;
            navigator.clipboard.writeText(full).then(showToast);
        });
    }

    // Tab handling
    function activateTab(name){
        tabs.forEach(t=>t.classList.toggle(`${PREFIX}-active`, t.dataset.tab===name));
        if(name==='quick') renderQuick();
        else renderTicket();
    }

    tabs.forEach(t=>t.addEventListener('click',()=>activateTab(t.dataset.tab)));

    // FAB & Panel toggling
    fab.addEventListener('click',()=>panel.classList.toggle(`${PREFIX}-open`));
    closeBtn.addEventListener('click',()=>panel.classList.remove(`${PREFIX}-open`));

    // Initialize with Quick Fixes
    renderQuick();
})();