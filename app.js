// --- WireFlow AI Application Script ---

// --- State Management ---
let state = {
    apiKey: localStorage.getItem('wireflow_gemini_api_key') || '',
    storyboardData: null, // Holds the generated project JSON
    currentStepIndex: 0,  // Active step in focus workspace
    currentDevice: 'desktop', // 'desktop', 'tablet', 'mobile'
    activeTab: 'focus', // 'focus', 'flow'
};

// --- DOM Selectors ---
const dom = {
    promptInput: document.getElementById('prompt-input'),
    btnGenerate: document.getElementById('btn-generate'),
    btnExport: document.getElementById('btn-export'),
    btnSettings: document.getElementById('btn-settings'),
    modelSelect: document.getElementById('model-select'),
    apiStatusWidget: document.getElementById('api-status-widget'),
    apiStatusText: document.getElementById('api-status-text'),
    btnSetupNow: document.getElementById('btn-setup-now'),
    
    // Workspaces
    workspaceControlsRow: document.getElementById('workspace-controls-row'),
    projectTitle: document.getElementById('storyboard-project-title'),
    projectSubtitle: document.getElementById('storyboard-project-subtitle'),
    emptyWorkspace: document.getElementById('empty-workspace'),
    focusWorkspace: document.getElementById('focus-workspace'),
    flowWorkspace: document.getElementById('flow-workspace'),
    viewTabs: document.querySelectorAll('.view-tab'),
    
    // Sidebar steps
    sidebarStepsSection: document.getElementById('sidebar-steps-section'),
    sidebarStepList: document.getElementById('sidebar-step-list'),
    
    // Focus View Details
    detailsStepBadge: document.getElementById('details-step-badge'),
    detailsStepTitle: document.getElementById('details-step-title'),
    detailsStepDesc: document.getElementById('details-step-desc'),
    detailsStepFlow: document.getElementById('details-step-flow'),
    detailsLayoutList: document.getElementById('details-layout-list'),
    
    // Device Mockup elements
    deviceMockup: document.getElementById('current-device-mockup'),
    deviceUrlBar: document.getElementById('device-url-bar'),
    wireframeRenderTarget: document.getElementById('wireframe-render-target'),
    deviceBtns: document.querySelectorAll('.device-btn'),
    
    // Canvas target for side-by-side flow
    flowCanvasTarget: document.getElementById('flow-canvas-target'),
    
    // Settings Modal
    settingsModal: document.getElementById('settings-modal'),
    modalApiKey: document.getElementById('modal-api-key'),
    btnModalSave: document.getElementById('btn-modal-save'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    
    // Loaders and alerts
    loadingScreen: document.getElementById('loading-screen'),
    loadingTitle: document.getElementById('loading-title'),
    loadingSubtitle: document.getElementById('loading-subtitle'),
    toast: document.getElementById('toast-notification'),
    toastMessage: document.getElementById('toast-message'),
    toastIcon: document.getElementById('toast-icon'),
    
    // Print container
    pdfExportContainer: document.getElementById('pdf-export-container'),
    
    // Example buttons
    exampleBtns: document.querySelectorAll('.example-prompt-btn')
};

// --- Component Default Schemes for Safe Rendering ---
const COMPONENT_DEFAULTS = {
    header: { logo: 'My App', links: ['Home', 'Features', 'Pricing'], button: 'Get Started' },
    hero: { headline: 'Innovate Your Workflow', subheading: 'Empower your productivity with real-time operations, analytics, and automation.', cta: 'Start Trial Now' },
    features: { cards: [{ title: 'Speedy Integrations', desc: 'Plug and play features with your current systems in minutes.' }, { title: 'Advanced Protection', desc: 'Secure encryption layers keep your database isolated and private.' }, { title: 'Predictive Analysis', desc: 'Leverage AI to forecast user patterns and increase retention rates.' }] },
    search: { placeholder: 'Search products, assets, or documentation...', button: 'Search' },
    product_grid: { products: [{ title: 'Professional License', desc: 'For growing teams looking to automate workflows.', price: '$29/mo' }, { title: 'Enterprise Suite', desc: 'For global enterprises needing dedicated support.', price: '$99/mo' }, { title: 'Starter Package', desc: 'Basic metrics tracking tools for freelancers.', price: '$9/mo' }] },
    product_details: { title: 'Premium Care Plan', rating: '★ 4.9 (124 reviews)', price: '$49.00', desc: 'Includes priority 24/7 care calls, live diagnostic panels, and routine weekly checkups with registered experts. Tailored specifically to your app requirements.', button: 'Subscribe Now' },
    form: { title: 'Create Account', fields: ['Full Name', 'Work Email', 'Create Password'], button: 'Register' },
    cart_summary: { items: [{ name: 'Premium Care Plan Subscription', qty: 'Qty: 1', price: '$49.00' }, { name: 'Setup Configuration Fee', qty: 'Qty: 1', price: '$15.00' }], total: '$64.00' },
    success: { title: 'Order Complete!', desc: 'Thank you for choosing WireFlow AI. We have sent a purchase invoice to your email address.', order_no: 'Order #WF-9284920', button: 'Access Dashboard' },
    dashboard: { logo: 'WireFlow', cards: [{ label: 'Total Revenue', value: '$12,482' }, { label: 'Active Subscriptions', value: '412' }, { label: 'Conversion Rate', value: '3.4%' }], table: { headers: ['Product', 'Status', 'Cost'], rows: [['Premium Care', 'Active', '$49'], ['Starter Plan', 'Pending', '$9'], ['Enterprise Suite', 'Active', '$99']] } }
};

// --- Initializer ---
function init() {
    setupEventListeners();
    updateApiStatusDisplay();
    lucide.createIcons();
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    // API settings modal toggle
    dom.btnSettings.addEventListener('click', () => openModal());
    dom.btnSetupNow.addEventListener('click', () => openModal());
    dom.btnModalCancel.addEventListener('click', () => closeModal());
    dom.btnModalSave.addEventListener('click', saveApiKey);
    
    // Example buttons click
    dom.exampleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            dom.promptInput.value = btn.getAttribute('data-prompt');
            showToast('Example prompt loaded. Press Generate!', 'sparkles');
        });
    });

    // Generate action
    dom.btnGenerate.addEventListener('click', generateStoryboard);

    // Tab switcher
    dom.viewTabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            const selectedTab = e.target.getAttribute('data-tab');
            switchTab(selectedTab);
        });
    });

    // Device mockup sizing toggle
    dom.deviceBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const device = e.currentTarget.getAttribute('data-device');
            setDevice(device);
        });
    });

    // Save inline edits for step descriptions/flow directions
    dom.detailsStepTitle.addEventListener('blur', () => updateStepMetaData('title', dom.detailsStepTitle.innerText));
    dom.detailsStepDesc.addEventListener('blur', () => updateStepMetaData('description', dom.detailsStepDesc.innerText));
    dom.detailsStepFlow.addEventListener('blur', () => updateStepMetaData('user_flow', dom.detailsStepFlow.innerText));

    // Export PDF
    dom.btnExport.addEventListener('click', exportPdfPresentation);
}

// --- UI Actions & State Updates ---
function openModal() {
    dom.modalApiKey.value = state.apiKey;
    dom.settingsModal.classList.add('active');
}

function closeModal() {
    dom.settingsModal.classList.remove('active');
}

function saveApiKey() {
    const key = dom.modalApiKey.value.trim();
    if (!key) {
        showToast('Please enter a valid key', 'alert-circle');
        return;
    }
    state.apiKey = key;
    localStorage.setItem('wireflow_gemini_api_key', key);
    updateApiStatusDisplay();
    closeModal();
    showToast('API Key saved successfully!', 'check');
}

function updateApiStatusDisplay() {
    if (state.apiKey) {
        dom.apiStatusWidget.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 8px; height: 8px; border-radius: 50%; background-color: hsl(var(--success));"></div>
                <p style="font-size: 13px; font-weight: 600; color: #fff;">Gemini Connected</p>
            </div>
            <p style="font-size: 11px; color: hsl(var(--text-secondary)); word-break: break-all;">Key: ${state.apiKey.substring(0, 8)}...</p>
            <button id="btn-change-key" class="btn btn-secondary btn-sm" style="margin-top: 4px; padding: 4px 8px; font-size: 11px;">Change Key</button>
        `;
        document.getElementById('btn-change-key').addEventListener('click', openModal);
    } else {
        dom.apiStatusWidget.innerHTML = `
            <p style="font-size: 12px; color: hsl(var(--text-secondary));">⚠️ API Key missing. Configure to use AI generation.</p>
            <button id="btn-setup-now-widget" class="btn btn-primary btn-sm" style="margin-top: 4px; padding: 4px 8px; font-size: 11px;">Configure Key</button>
        `;
        document.getElementById('btn-setup-now-widget').addEventListener('click', openModal);
    }
}

function showToast(message, iconName = 'info') {
    dom.toastMessage.innerText = message;
    dom.toastIcon.setAttribute('data-lucide', iconName);
    lucide.createIcons();
    dom.toast.classList.add('active');
    
    setTimeout(() => {
        dom.toast.classList.remove('active');
    }, 3000);
}

function switchTab(tabName) {
    state.activeTab = tabName;
    dom.viewTabs.forEach(t => {
        if (t.getAttribute('data-tab') === tabName) {
            t.classList.add('active');
        } else {
            t.classList.remove('active');
        }
    });

    if (tabName === 'focus') {
        dom.focusWorkspace.classList.add('active');
        dom.flowWorkspace.classList.remove('active');
        renderFocusWorkspace();
    } else {
        dom.focusWorkspace.classList.remove('active');
        dom.flowWorkspace.classList.add('active');
        renderStoryboardFlowCanvas();
    }
}

function setDevice(device) {
    state.currentDevice = device;
    dom.deviceBtns.forEach(b => {
        if (b.getAttribute('data-device') === device) {
            b.classList.add('active');
        } else {
            b.classList.remove('active');
        }
    });

    // Update mockup frame style
    dom.deviceMockup.className = 'device-mockup ' + device;
}

// --- API Request to Gemini ---
async function generateStoryboard() {
    if (!state.apiKey) {
        showToast('Please set your Gemini API Key first!', 'alert-triangle');
        openModal();
        return;
    }

    const concept = dom.promptInput.value.trim();
    if (!concept) {
        showToast('Please write your app concept first!', 'alert-triangle');
        return;
    }

    // Set loading state
    dom.loadingScreen.classList.add('active');
    dom.loadingTitle.innerText = 'Creating Wireframe layouts...';
    dom.loadingSubtitle.innerText = 'Consulting Gemini to define the 5 key journey steps, generating copywriting, structure layouts, and instructions...';

    const selectedModel = dom.modelSelect.value;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${state.apiKey}`;

    const systemInstruction = `You are an expert product manager and lead UX/UI designer. 
Generate a comprehensive 5-step storyboard/user journey flow for the user's product idea.
You must return a JSON object conforming exactly to the following structure:
{
  "project_title": "Descriptive, short title for this product",
  "project_description": "A 1-2 sentence description of the product concept",
  "steps": [
    {
      "step_number": 1,
      "title": "Title of step (e.g. User Landing, Checkout Form)",
      "description": "Clear explanation of what happens on this screen and why it's critical.",
      "user_flow": "A description of where the user interacts next (e.g., 'Clicks the primary Search button')",
      "device_suggested": "desktop" or "mobile" or "tablet",
      "layout": [
        {
          "type": "header" | "hero" | "features" | "search" | "product_grid" | "product_details" | "form" | "cart_summary" | "success" | "dashboard",
          "content": {
            // Provide relevant copy and titles matching the component type. Be creative and product-specific.
            // E.g., for a hero: { "headline": "...", "subheading": "...", "cta": "..." }
            // E.g., for a form: { "title": "Create Account", "fields": ["Full Name", "Email"], "button": "Sign Up" }
            // E.g., for header: { "logo": "CustomName", "links": ["Nav1", "Nav2"], "button": "Action" }
            // E.g., for features: { "cards": [{"title": "Benefit 1", "desc": "..."}] } (exactly 3 cards)
            // E.g., for search: { "placeholder": "Search plant guides...", "button": "Search" }
            // E.g., for product_grid: { "products": [{"title": "Item 1", "desc": "...", "price": "$12"}] } (exactly 3 products)
            // E.g., for product_details: { "title": "Item Detail", "rating": "★ 4.8", "price": "$30", "desc": "Full details...", "button": "Add to Cart" }
            // E.g., for cart_summary: { "items": [{"name": "Item A", "qty": "Qty: 1", "price": "$30"}], "total": "$30" }
            // E.g., for success: { "title": "Check Out Complete", "desc": "Confirmation text...", "order_no": "Order #123", "button": "Go Home" }
            // E.g., for dashboard: { "logo": "Admin", "cards": [{"label": "Metric", "value": "100"}], "table": {"headers": ["Col1"], "rows": [["Cell1"]]} }
          }
        }
      ]
    }
  ]
}

CRITICAL RULES:
1. Ensure the JSON returned is valid, clean, and complies with this structure. Do not surround it with any explanation or markdown formatting in your response.
2. Return EXACTLY 5 steps.
3. For each step, include a logical sequence of 2-4 layout components (e.g., header, hero, features).
4. The product copy (headlines, card labels, pricing) must match the user's specific product idea. Do not use generic placeholders.`;

    const requestBody = {
        contents: [
            {
                role: "user",
                parts: [
                    { text: `Product Idea: "${concept}"` }
                ]
            }
        ],
        systemInstruction: {
            parts: [
                { text: systemInstruction }
            ]
        },
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2
        }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorDetails = await response.text();
            throw new Error(`HTTP ${response.status}: ${errorDetails}`);
        }

        const data = await response.json();
        const jsonText = data.candidates[0].content.parts[0].text;
        
        // Parse results
        state.storyboardData = JSON.parse(jsonText);
        
        // Post process / clean response layout structures
        cleanStoryboardData();

        // Enable actions and show workspaces
        dom.btnExport.removeAttribute('disabled');
        dom.emptyWorkspace.classList.remove('active');
        dom.workspaceControlsRow.style.display = 'flex';
        dom.sidebarStepsSection.style.display = 'flex';
        
        // Set project titles
        dom.projectTitle.innerText = state.storyboardData.project_title || 'Storyboard Generator';
        dom.projectSubtitle.innerText = state.storyboardData.project_description || 'Generated UX storyboard presentation';

        // Select the first step
        state.currentStepIndex = 0;
        state.currentDevice = state.storyboardData.steps[0].device_suggested || 'desktop';
        setDevice(state.currentDevice);
        
        buildStepsSidebarList();
        switchTab('focus');
        
        showToast('Storyboard generated successfully!', 'check-circle');

    } catch (err) {
        console.error('Gemini API Error: ', err);
        showToast('Generation failed: ' + err.message, 'alert-octagon');
    } finally {
        dom.loadingScreen.classList.remove('active');
    }
}

// Ensure all layouts contain valid structures and default fallback arrays if Gemini left them out
function cleanStoryboardData() {
    if (!state.storyboardData || !state.storyboardData.steps) return;
    state.storyboardData.steps.forEach((step, stepIdx) => {
        step.step_number = stepIdx + 1;
        if (!step.layout || !Array.isArray(step.layout)) {
            step.layout = [{ type: 'header', content: {} }, { type: 'hero', content: {} }];
        }
        
        // Assign random unique ID to each section for drag-and-drop reference
        step.layout.forEach((comp, compIdx) => {
            comp.id = `comp-${stepIdx}-${compIdx}-${Math.random().toString(36).substr(2, 9)}`;
            
            // Inject default configurations if some specific component keys are missing
            const defaults = COMPONENT_DEFAULTS[comp.type] || {};
            if (!comp.content) comp.content = {};
            comp.content = { ...defaults, ...comp.content };
        });
    });
}

// --- Sidebar Step List Builder ---
function buildStepsSidebarList() {
    dom.sidebarStepList.innerHTML = '';
    state.storyboardData.steps.forEach((step, idx) => {
        const activeClass = idx === state.currentStepIndex ? 'active' : '';
        const item = document.createElement('div');
        item.className = `sidebar-step-item ${activeClass}`;
        item.dataset.index = idx;
        
        // Deduce icon based on component types
        let iconHtml = `<i data-lucide="layout"></i>`;
        if (idx === 0) iconHtml = `<i data-lucide="home"></i>`;
        else if (idx === 4) iconHtml = `<i data-lucide="check-circle-2"></i>`;
        else {
            const hasForm = step.layout.some(c => c.type === 'form');
            const hasDetails = step.layout.some(c => c.type === 'product_details');
            if (hasForm) iconHtml = `<i data-lucide="file-input"></i>`;
            else if (hasDetails) iconHtml = `<i data-lucide="text-select"></i>`;
        }

        item.innerHTML = `
            <div class="step-num">${idx + 1}</div>
            <div class="step-info">
                <span class="step-info-title">${escapeHTML(step.title)}</span>
                <span class="step-info-type">${step.device_suggested || 'desktop'} view</span>
            </div>
        `;

        item.addEventListener('click', () => {
            selectStep(idx);
        });

        dom.sidebarStepList.appendChild(item);
    });
    lucide.createIcons();
}

function selectStep(index) {
    state.currentStepIndex = index;
    const step = state.storyboardData.steps[index];
    state.currentDevice = step.device_suggested || 'desktop';
    setDevice(state.currentDevice);
    
    // Update sidebar steps indicators
    const items = dom.sidebarStepList.querySelectorAll('.sidebar-step-item');
    items.forEach((item, idx) => {
        if (idx === index) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    renderFocusWorkspace();
}

// --- Focus View Render Engine ---
function renderFocusWorkspace() {
    if (!state.storyboardData) return;
    const step = state.storyboardData.steps[state.currentStepIndex];

    // Details panel updating
    dom.detailsStepBadge.innerText = `Step ${step.step_number}`;
    dom.detailsStepTitle.innerText = step.title;
    dom.detailsStepDesc.innerText = step.description;
    dom.detailsStepFlow.innerText = step.user_flow;
    dom.deviceUrlBar.innerText = `https://app.wireflow.ai/${step.title.toLowerCase().replace(/\s+/g, '-')}`;

    const deviceEl = document.getElementById('details-step-device-info');
    if (deviceEl) {
        deviceEl.innerText = (step.device_suggested || 'desktop').toUpperCase() + ' VIEW';
    }

    // Render wireframe modules list with sorting/deleting options
    renderModulesList(step);

    // Dynamic Wireframe Renderer
    renderWireframeMockup(step, dom.wireframeRenderTarget);
}

// Sidebar modular summary controls in single view
function renderModulesList(step) {
    dom.detailsLayoutList.innerHTML = '';
    step.layout.forEach((comp, idx) => {
        const row = document.createElement('div');
        row.style.cssText = `
            display: flex;
            align-items: center;
            justify-content: space-between;
            background-color: hsl(var(--bg-surface-elevated));
            border: 1px solid hsl(var(--border-color));
            padding: 8px 12px;
            border-radius: var(--radius-sm);
            font-size: 12px;
        `;
        
        row.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px;">
                <i data-lucide="menu" style="width: 14px; height: 14px; color: hsl(var(--text-muted)); cursor: grab;"></i>
                <span style="font-weight: 600; text-transform: uppercase;">${comp.type}</span>
            </div>
            <div style="display: flex; gap: 6px;">
                <button class="wf-sidebar-btn" data-action="up" data-idx="${idx}" style="cursor: pointer;"><i data-lucide="chevron-up" style="width: 14px; height: 14px;"></i></button>
                <button class="wf-sidebar-btn" data-action="down" data-idx="${idx}" style="cursor: pointer;"><i data-lucide="chevron-down" style="width: 14px; height: 14px;"></i></button>
                <button class="wf-sidebar-btn" data-action="delete" data-idx="${idx}" style="cursor: pointer; color: hsl(var(--danger));"><i data-lucide="trash-2" style="width: 14px; height: 14px;"></i></button>
            </div>
        `;

        // Bind quick list controls
        row.querySelectorAll('.wf-sidebar-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = btn.getAttribute('data-action');
                const compIdx = parseInt(btn.getAttribute('data-idx'));
                handleModuleAction(step, compIdx, action);
            });
        });

        dom.detailsLayoutList.appendChild(row);
    });

    // Add modular dropdown button selector at the bottom
    const addSectionContainer = document.createElement('div');
    addSectionContainer.className = 'add-section-wrapper';
    addSectionContainer.innerHTML = `
        <button class="add-section-btn" id="btn-add-module-action">
            <i data-lucide="plus-circle" style="width: 14px; height: 14px;"></i> Add Wireframe Block
        </button>
    `;
    dom.detailsLayoutList.appendChild(addSectionContainer);
    
    // Wire up inline block creation dropdown/selector
    document.getElementById('btn-add-module-action').addEventListener('click', (e) => {
        showModuleCreationDropdown(e.currentTarget, step);
    });

    lucide.createIcons();
}

function showModuleCreationDropdown(anchor, step) {
    // Basic browser popup for simplicity or a custom select overlay
    const options = Object.keys(COMPONENT_DEFAULTS);
    const optionsList = options.map((opt, i) => `${i + 1}. ${opt.toUpperCase()}`).join('\n');
    const input = prompt(`Choose a wireframe block type to append:\n${optionsList}\n\nEnter the number:`, "2");
    
    if (input) {
        const choiceIdx = parseInt(input) - 1;
        if (choiceIdx >= 0 && choiceIdx < options.length) {
            const blockType = options[choiceIdx];
            const newBlock = {
                id: `comp-${state.currentStepIndex}-${Math.random().toString(36).substr(2, 9)}`,
                type: blockType,
                content: JSON.parse(JSON.stringify(COMPONENT_DEFAULTS[blockType])) // deep copy
            };
            step.layout.push(newBlock);
            renderFocusWorkspace();
            showToast(`Added ${blockType.toUpperCase()} block!`, 'plus-circle');
        } else {
            showToast('Invalid selection index', 'alert-circle');
        }
    }
}

function handleModuleAction(step, compIdx, action) {
    if (action === 'delete') {
        if (step.layout.length <= 1) {
            showToast('A wireframe must have at least one block!', 'alert-triangle');
            return;
        }
        step.layout.splice(compIdx, 1);
        renderFocusWorkspace();
        showToast('Section deleted successfully', 'trash-2');
    } else if (action === 'up') {
        if (compIdx === 0) return;
        const temp = step.layout[compIdx];
        step.layout[compIdx] = step.layout[compIdx - 1];
        step.layout[compIdx - 1] = temp;
        renderFocusWorkspace();
    } else if (action === 'down') {
        if (compIdx === step.layout.length - 1) return;
        const temp = step.layout[compIdx];
        step.layout[compIdx] = step.layout[compIdx + 1];
        step.layout[compIdx + 1] = temp;
        renderFocusWorkspace();
    }
}

// Core Rendering logic parsing JSON blocks to DOM structures
function renderWireframeMockup(step, targetEl, isStaticForPrint = false) {
    targetEl.innerHTML = '';
    
    const wrapper = document.createElement('div');
    wrapper.className = 'wireframe-canvas';
    
    step.layout.forEach((comp, idx) => {
        const section = document.createElement('div');
        section.className = 'wf-section';
        section.dataset.id = comp.id;
        section.dataset.idx = idx;

        // If rendering in active edit dashboard, provide drag-and-drop handles and deletion controllers
        if (!isStaticForPrint) {
            section.setAttribute('draggable', 'true');
            setupDragAndDropEvents(section);
            
            // Hover tools header overlay
            const controls = document.createElement('div');
            controls.className = 'wf-controls';
            controls.innerHTML = `
                <div class="wf-btn drag-handle" title="Drag to reorder"><i data-lucide="grip-vertical" style="width: 14px; height: 14px;"></i></div>
                <div class="wf-btn move-up" title="Move Up"><i data-lucide="arrow-up" style="width: 14px; height: 14px;"></i></div>
                <div class="wf-btn move-down" title="Move Down"><i data-lucide="arrow-down" style="width: 14px; height: 14px;"></i></div>
                <div class="wf-btn delete-btn" title="Delete section" style="color: hsl(var(--danger));"><i data-lucide="trash" style="width: 14px; height: 14px;"></i></div>
            `;
            
            // Hook up controls buttons
            controls.querySelector('.move-up').addEventListener('click', () => handleModuleAction(step, idx, 'up'));
            controls.querySelector('.move-down').addEventListener('click', () => handleModuleAction(step, idx, 'down'));
            controls.querySelector('.delete-btn').addEventListener('click', () => handleModuleAction(step, idx, 'delete'));
            
            section.appendChild(controls);
        }

        // Render inner HTML layout structures based on component category
        const html = getComponentHtml(comp.type, comp.content, isStaticForPrint);
        const innerContent = document.createElement('div');
        innerContent.innerHTML = html;
        section.appendChild(innerContent);

        // Bind interactive inline text editing handlers on text nodes
        if (!isStaticForPrint) {
            bindInlineTextEditing(section, comp);
        }

        wrapper.appendChild(section);
    });

    targetEl.appendChild(wrapper);
    if (!isStaticForPrint) {
        lucide.createIcons();
    }
}

// Drag & Drop HTML5 APIs implementation
let draggedEl = null;

function setupDragAndDropEvents(element) {
    element.addEventListener('dragstart', (e) => {
        draggedEl = element;
        element.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
    });

    element.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    });

    element.addEventListener('drop', (e) => {
        e.preventDefault();
        if (draggedEl !== element) {
            const step = state.storyboardData.steps[state.currentStepIndex];
            const srcIdx = parseInt(draggedEl.dataset.idx);
            const destIdx = parseInt(element.dataset.idx);
            
            // Reorder
            const [removed] = step.layout.splice(srcIdx, 1);
            step.layout.splice(destIdx, 0, removed);
            
            renderFocusWorkspace();
            showToast('Blocks rearranged successfully!', 'move');
        }
    });

    element.addEventListener('dragend', () => {
        element.classList.remove('dragging');
        draggedEl = null;
    });
}

// Binds contenteditable focus/blur logic to live update back into storyboardData
function bindInlineTextEditing(sectionEl, comp) {
    const editableElements = sectionEl.querySelectorAll('[contenteditable="true"]');
    editableElements.forEach(el => {
        el.addEventListener('blur', (e) => {
            const key = el.getAttribute('data-key');
            const arrayIndex = el.getAttribute('data-array-idx');
            const arraySubKey = el.getAttribute('data-sub-key');
            const value = el.innerText.trim();

            if (arrayIndex !== null && arraySubKey !== null) {
                // Modifying nested list items e.g., features, product lists, or table cells
                const idx = parseInt(arrayIndex);
                if (comp.type === 'features' && comp.content.cards && comp.content.cards[idx]) {
                    comp.content.cards[idx][arraySubKey] = value;
                } else if (comp.type === 'product_grid' && comp.content.products && comp.content.products[idx]) {
                    comp.content.products[idx][arraySubKey] = value;
                } else if (comp.type === 'cart_summary' && comp.content.items && comp.content.items[idx]) {
                    comp.content.items[idx][arraySubKey] = value;
                } else if (comp.type === 'dashboard' && comp.content.cards && comp.content.cards[idx]) {
                    comp.content.cards[idx][arraySubKey] = value;
                } else if (comp.type === 'dashboard' && comp.content.table && comp.content.table.rows && comp.content.table.rows[idx]) {
                    const cellIdx = parseInt(arraySubKey);
                    comp.content.table.rows[idx][cellIdx] = value;
                }
            } else if (arrayIndex !== null) {
                // Modifying basic array lists (like header links or form labels)
                const idx = parseInt(arrayIndex);
                if (Array.isArray(comp.content[key]) && comp.content[key][idx] !== undefined) {
                    comp.content[key][idx] = value;
                }
            } else {
                // Modifying single text variables
                comp.content[key] = value;
            }
        });
    });
}

// Metadata update (Step titles and instructions edits in left-hand details block)
function updateStepMetaData(field, value) {
    if (!state.storyboardData) return;
    const step = state.storyboardData.steps[state.currentStepIndex];
    step[field] = value.trim();
    
    // If title changed, update the sidebar step items name
    if (field === 'title') {
        buildStepsSidebarList();
    }
}

// Generate the specific mockup HTML template mapping based on the wireframe module category
function getComponentHtml(type, content, isPrint = false) {
    const editAttr = isPrint ? '' : 'contenteditable="true"';
    
    switch (type) {
        case 'header': {
            const logo = content.logo || 'Logo';
            const links = content.links || ['Home', 'About'];
            const button = content.button || 'Action';
            
            let linksHtml = '';
            links.forEach((link, idx) => {
                linksHtml += `<span class="wf-nav-item" ${editAttr} data-key="links" data-array-idx="${idx}">${escapeHTML(link)}</span>`;
            });
            
            return `
                <div class="wf-header">
                    <span class="wf-logo" ${editAttr} data-key="logo">${escapeHTML(logo)}</span>
                    <div class="wf-nav">${linksHtml}</div>
                    <span class="wf-header-cta" ${editAttr} data-key="button">${escapeHTML(button)}</span>
                </div>
            `;
        }
        
        case 'hero': {
            const headline = content.headline || 'Headline';
            const subheading = content.subheading || 'Subheading';
            const cta = content.cta || 'CTA Button';
            
            return `
                <div class="wf-hero">
                    <div class="wf-hero-title" ${editAttr} data-key="headline">${escapeHTML(headline)}</div>
                    <div class="wf-hero-sub" ${editAttr} data-key="subheading">${escapeHTML(subheading)}</div>
                    <div class="wf-hero-cta" ${editAttr} data-key="cta">${escapeHTML(cta)}</div>
                    <div class="wf-image-placeholder">[Visual Representation Placeholder / Dashboard Interface Graphic]</div>
                </div>
            `;
        }

        case 'features': {
            const cards = content.cards || [];
            let cardsHtml = '';
            cards.forEach((card, idx) => {
                cardsHtml += `
                    <div class="wf-feature-card">
                        <div class="wf-card-icon"><i data-lucide="star" style="width: 10px; height: 10px;"></i></div>
                        <div class="wf-card-title" ${editAttr} data-key="cards" data-array-idx="${idx}" data-sub-key="title">${escapeHTML(card.title)}</div>
                        <div class="wf-card-desc" ${editAttr} data-key="cards" data-array-idx="${idx}" data-sub-key="desc">${escapeHTML(card.desc)}</div>
                    </div>
                `;
            });
            return `<div class="wf-features">${cardsHtml}</div>`;
        }

        case 'search': {
            const placeholder = content.placeholder || 'Search...';
            const button = content.button || 'Search';
            return `
                <div class="wf-search-section">
                    <div class="wf-input-mock" ${editAttr} data-key="placeholder">${escapeHTML(placeholder)}</div>
                    <div class="wf-btn-mock" ${editAttr} data-key="button">${escapeHTML(button)}</div>
                </div>
            `;
        }

        case 'product_grid': {
            const products = content.products || [];
            let gridHtml = '';
            products.forEach((prod, idx) => {
                gridHtml += `
                    <div class="wf-product-card">
                        <div class="wf-product-img">[IMG]</div>
                        <div class="wf-product-info">
                            <div class="wf-product-title" ${editAttr} data-key="products" data-array-idx="${idx}" data-sub-key="title">${escapeHTML(prod.title)}</div>
                            <div class="wf-product-price" ${editAttr} data-key="products" data-array-idx="${idx}" data-sub-key="price">${escapeHTML(prod.price)}</div>
                            <div class="wf-product-cta">Buy Now</div>
                        </div>
                    </div>
                `;
            });
            return `<div class="wf-product-grid">${gridHtml}</div>`;
        }

        case 'product_details': {
            const title = content.title || 'Product Title';
            const rating = content.rating || '★ 4.8';
            const price = content.price || '$0.00';
            const desc = content.desc || 'Details...';
            const button = content.button || 'Add to Cart';

            return `
                <div class="wf-product-details">
                    <div class="wf-details-img">[Product Image Wireframe Graphic]</div>
                    <div class="wf-details-info">
                        <div class="wf-details-title" ${editAttr} data-key="title">${escapeHTML(title)}</div>
                        <div class="wf-details-meta">
                            <span ${editAttr} data-key="rating">${escapeHTML(rating)}</span>
                            <span ${editAttr} data-key="price" style="font-weight: 700;">${escapeHTML(price)}</span>
                        </div>
                        <div class="wf-details-desc" ${editAttr} data-key="desc">${escapeHTML(desc)}</div>
                        <div class="wf-details-cta" ${editAttr} data-key="button">${escapeHTML(button)}</div>
                    </div>
                </div>
            `;
        }

        case 'form': {
            const title = content.title || 'Form';
            const fields = content.fields || ['Field'];
            const button = content.button || 'Submit';
            
            let fieldsHtml = '';
            fields.forEach((field, idx) => {
                fieldsHtml += `
                    <div class="wf-form-field">
                        <div class="wf-label" ${editAttr} data-key="fields" data-array-idx="${idx}">${escapeHTML(field)}</div>
                        <div class="wf-input">[ Enter ${escapeHTML(field)}... ]</div>
                    </div>
                `;
            });

            return `
                <div class="wf-form">
                    <h4 style="text-align: center; margin-bottom: 8px;" ${editAttr} data-key="title">${escapeHTML(title)}</h4>
                    ${fieldsHtml}
                    <div class="wf-form-submit" ${editAttr} data-key="button">${escapeHTML(button)}</div>
                </div>
            `;
        }

        case 'cart_summary': {
            const items = content.items || [];
            const total = content.total || '$0.00';
            
            let itemsHtml = '';
            items.forEach((item, idx) => {
                itemsHtml += `
                    <div class="wf-cart-item">
                        <div class="wf-item-info">
                            <div class="wf-item-img"></div>
                            <div class="wf-item-text">
                                <span class="wf-item-name" ${editAttr} data-key="items" data-array-idx="${idx}" data-sub-key="name">${escapeHTML(item.name)}</span>
                                <span class="wf-item-qty" ${editAttr} data-key="items" data-array-idx="${idx}" data-sub-key="qty">${escapeHTML(item.qty)}</span>
                            </div>
                        </div>
                        <span class="wf-item-price" ${editAttr} data-key="items" data-array-idx="${idx}" data-sub-key="price">${escapeHTML(item.price)}</span>
                    </div>
                `;
            });

            return `
                <div class="wf-cart">
                    <h4 style="border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 6px;">Shopping Cart</h4>
                    ${itemsHtml}
                    <div class="wf-cart-total">
                        <span>Total:</span>
                        <span ${editAttr} data-key="total">${escapeHTML(total)}</span>
                    </div>
                </div>
            `;
        }

        case 'success': {
            const title = content.title || 'Success';
            const desc = content.desc || 'Complete.';
            const order_no = content.order_no || '#000';
            const button = content.button || 'Continue';

            return `
                <div class="wf-success">
                    <div class="wf-success-badge"><i data-lucide="check" style="width: 20px; height: 20px;"></i></div>
                    <div class="wf-success-title" ${editAttr} data-key="title">${escapeHTML(title)}</div>
                    <div class="wf-success-text" ${editAttr} data-key="desc">${escapeHTML(desc)}</div>
                    <div class="wf-success-ref" ${editAttr} data-key="order_no">${escapeHTML(order_no)}</div>
                    <div class="wf-hero-cta" ${editAttr} data-key="button" style="margin-top: 8px;">${escapeHTML(button)}</div>
                </div>
            `;
        }

        case 'dashboard': {
            const logo = content.logo || 'Dashboard';
            const cards = content.cards || [];
            const table = content.table || { headers: [], rows: [] };

            let cardsHtml = '';
            cards.forEach((card, idx) => {
                cardsHtml += `
                    <div class="wf-dash-card">
                        <div class="wf-dash-label" ${editAttr} data-key="cards" data-array-idx="${idx}" data-sub-key="label">${escapeHTML(card.label)}</div>
                        <div class="wf-dash-value" ${editAttr} data-key="cards" data-array-idx="${idx}" data-sub-key="value">${escapeHTML(card.value)}</div>
                    </div>
                `;
            });

            let tableHeadHtml = '';
            if (table.headers) {
                table.headers.forEach(h => {
                    tableHeadHtml += `<div class="wf-table-cell header-cell">${escapeHTML(h)}</div>`;
                });
            }

            let tableRowsHtml = '';
            if (table.rows) {
                table.rows.forEach((row, rowIdx) => {
                    let rowCells = '';
                    row.forEach((cell, cellIdx) => {
                        rowCells += `<div class="wf-table-cell" ${editAttr} data-key="dashboard" data-array-idx="${rowIdx}" data-sub-key="${cellIdx}">${escapeHTML(cell)}</div>`;
                    });
                    tableRowsHtml += `<div class="wf-table-row">${rowCells}</div>`;
                });
            }

            return `
                <div class="wf-dashboard">
                    <div class="wf-dash-side">
                        <div class="wf-dash-logo"></div>
                        <div class="wf-dash-menu">
                            <div class="wf-dash-link"></div>
                            <div class="wf-dash-link"></div>
                            <div class="wf-dash-link"></div>
                        </div>
                    </div>
                    <div class="wf-dash-main">
                        <div style="font-weight: 700; font-size: 11px; margin-bottom: 4px;" ${editAttr} data-key="logo">${escapeHTML(logo)} Overview</div>
                        <div class="wf-dash-stats">${cardsHtml}</div>
                        <div class="wf-dash-table">
                            <div class="wf-table-row" style="background-color: rgba(255,255,255,0.02);">${tableHeadHtml}</div>
                            ${tableRowsHtml}
                        </div>
                    </div>
                </div>
            `;
        }

        default:
            return `<div>Unsupported Block</div>`;
    }
}

// Helpers
function escapeHTML(str) {
    if (!str) return '';
    return str.toString()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

// --- Side-by-Side Storyboard Flow Canvas Renderer ---
function renderStoryboardFlowCanvas() {
    if (!state.storyboardData) return;
    dom.flowCanvasTarget.innerHTML = '';

    state.storyboardData.steps.forEach((step, idx) => {
        const activeClass = idx === state.currentStepIndex ? 'active' : '';
        const card = document.createElement('div');
        card.className = `flow-step-card ${activeClass}`;
        
        // Add dynamic mini device headers
        let deviceIcon = 'monitor';
        if (step.device_suggested === 'mobile') deviceIcon = 'smartphone';
        else if (step.device_suggested === 'tablet') deviceIcon = 'tablet';

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 8px;">
                <span class="badge" style="font-size: 9px;">Step ${step.step_number}</span>
                <span style="font-size: 11px; color: hsl(var(--text-muted)); font-weight: 600; text-transform: uppercase;">
                    <i data-lucide="${deviceIcon}" style="width: 12px; height: 12px; display: inline-block; vertical-align: middle;"></i> ${step.device_suggested || 'desktop'}
                </span>
            </div>
            <h3 style="font-size: 15px; font-weight: 700; margin-top: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHTML(step.title)}</h3>
            <p style="font-size: 12px; color: hsl(var(--text-secondary)); height: 36px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">${escapeHTML(step.description)}</p>
            
            <!-- Miniature Mockup target container -->
            <div class="device-mockup ${step.device_suggested || 'desktop'}" style="max-height: 200px;">
                <div class="device-bar">
                    <div style="display: flex; gap: 4px;">
                        <div class="dot" style="width: 6px; height: 6px;"></div>
                        <div class="dot" style="width: 6px; height: 6px;"></div>
                        <div class="dot" style="width: 6px; height: 6px;"></div>
                    </div>
                </div>
                <div class="device-content" id="mini-render-target-${idx}">
                    <!-- Renders wireframe elements dynamically inside flow card -->
                </div>
            </div>

            <div class="user-flow-box" style="padding: 8px 10px; font-size: 11px; background-color: rgba(0, 0, 0, 0.2); margin-top: 4px; height: 42px; overflow: hidden;">
                <strong>Flow:</strong> ${escapeHTML(step.user_flow)}
            </div>
        `;

        // Render transition arrows between cards (except for final card)
        if (idx < state.storyboardData.steps.length - 1) {
            const connector = document.createElement('div');
            connector.className = 'flow-connector';
            connector.innerHTML = `<i data-lucide="arrow-right" style="width: 14px; height: 14px;"></i>`;
            card.appendChild(connector);
        }

        // Enable navigation click directly on flow cards
        card.addEventListener('click', () => {
            selectStep(idx);
            switchTab('focus');
            showToast(`Switched workspace to Step ${idx+1}`, 'monitor');
        });

        dom.flowCanvasTarget.appendChild(card);

        // Render wireframe contents inside miniature device frame
        const miniTarget = document.getElementById(`mini-render-target-${idx}`);
        renderWireframeMockup(step, miniTarget, true);
    });

    lucide.createIcons();
}

// --- PDF Export Logic (html2pdf integration) ---
async function exportPdfPresentation() {
    if (!state.storyboardData) return;

    dom.loadingScreen.classList.add('active');
    dom.loadingTitle.innerText = 'Assembling PDF Pages...';
    dom.loadingSubtitle.innerText = 'Compiling landscape A4 print views, parsing CSS styling blocks, and generating high-resolution PDF presentation file...';

    // Clear export container
    dom.pdfExportContainer.innerHTML = '';

    // Loop steps and render printable components
    state.storyboardData.steps.forEach((step, idx) => {
        const page = document.createElement('div');
        page.className = 'pdf-page';
        
        let deviceIcon = 'monitor';
        if (step.device_suggested === 'mobile') deviceIcon = 'smartphone';
        else if (step.device_suggested === 'tablet') deviceIcon = 'tablet';

        page.innerHTML = `
            <div class="pdf-header">
                <div class="pdf-title-box">
                    <span class="pdf-step-num">Step ${step.step_number} of 5</span>
                    <span class="pdf-step-title">${escapeHTML(step.title)}</span>
                </div>
                <div class="logo-text" style="color: #4f46e5; font-size: 16px; font-weight: 700;">WireFlow AI</div>
            </div>
            
            <div class="pdf-body">
                <div class="pdf-notes">
                    <div>
                        <h4 class="pdf-section-title">Screen Concept Description</h4>
                        <p class="pdf-desc" style="margin-top: 6px;">${escapeHTML(step.description)}</p>
                    </div>
                    <div>
                        <h4 class="pdf-section-title">Interaction & User Directions</h4>
                        <p class="pdf-flow" style="margin-top: 6px;">${escapeHTML(step.user_flow)}</p>
                    </div>
                    <div>
                        <h4 class="pdf-section-title">Device Layout Scope</h4>
                        <p class="pdf-desc" style="margin-top: 6px; text-transform: capitalize; font-weight: 600; color: #4f46e5;">
                            ${step.device_suggested || 'desktop'} Presentation View
                        </p>
                    </div>
                </div>
                
                <div class="pdf-mockup-wrapper">
                    <div class="device-mockup ${step.device_suggested || 'desktop'}" style="width: 100%; height: auto; aspect-ratio: 16/10;">
                        <div class="device-bar" style="background-color: #f3f4f6; border-bottom: 1px solid #e5e7eb;">
                            <div style="display: flex; gap: 4px;">
                                <div class="dot" style="background-color: #ef4444; width: 6px; height: 6px;"></div>
                                <div class="dot" style="background-color: #eab308; width: 6px; height: 6px;"></div>
                                <div class="dot" style="background-color: #22c55e; width: 6px; height: 6px;"></div>
                            </div>
                        </div>
                        <div class="device-content" id="pdf-render-target-${idx}" style="background-color: #ffffff; color: #111111; padding: 12px;">
                            <!-- Static mockup content goes here -->
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="pdf-footer">
                <span>Concept: ${escapeHTML(state.storyboardData.project_title)}</span>
                <span>Generated by WireFlow AI Dashboard</span>
            </div>
        `;

        dom.pdfExportContainer.appendChild(page);

        // Populate mockup container on white background print styling
        const pdfTarget = document.getElementById(`pdf-render-target-${idx}`);
        renderWireframeMockup(step, pdfTarget, true);
    });

    // Render Lucide vector icons inside the PDF container
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Options for PDF generator
    const opt = {
        margin:       0,
        filename:     `${state.storyboardData.project_title.toLowerCase().replace(/\s+/g, '-')}-storyboard.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
    };

    try {
        // Trigger html2pdf export operation
        await html2pdf().from(dom.pdfExportContainer).set(opt).save();
        showToast('PDF exported successfully!', 'download');
    } catch (err) {
        console.error('PDF generation failure:', err);
        showToast('Failed to export PDF: ' + err.message, 'alert-triangle');
    } finally {
        dom.loadingScreen.classList.remove('active');
        dom.pdfExportContainer.innerHTML = ''; // Clean up printing layers
    }
}

// Run init
window.addEventListener('DOMContentLoaded', init);
