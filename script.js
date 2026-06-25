// =========================================================================
//  AAI BREATH ANALYZER RANDOMIZER - GLOBAL CONFIGURATION & STATES
// =========================================================================
let currentHistoryPage = 1;
let activeSystemMode = "home"; // "home" = Daily Shift BA, "mandatory" = Mandatory BA, "psychoactive" = Psychoactive
const isStandalone = (typeof require !== 'undefined');

let fsModule = null;
let vaultFilePath = "";

if (isStandalone) {
    try {
        fsModule = require('fs');
        const storageDir = process.env.APPDATA + '\\AAI_BA_Vault';
        vaultFilePath = storageDir + '\\master_data.dat';

        if (!fsModule.existsSync(storageDir)){
            fsModule.mkdirSync(storageDir, { recursive: true });
        }
    } catch (err) {
        console.error("Native system file-subsystem binding fault:", err);
    }
}

// -------------------------------------------------------------------------
//  1. NAVIGATION & DROPDOWN MANAGEMENT
// -------------------------------------------------------------------------
function toggleDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('additionalDropdownContent');
    if (dropdown) dropdown.classList.toggle('show');
}

function setMenuActiveState(activeBtnId) {
    const homeBtn = document.getElementById('navHomeBtn');
    const historyBtn = document.getElementById('navHistoryBtn');
    const additionalBtn = document.getElementById('navAdditionalBtn');
    if (document.getElementById('navAboutBtn')) document.getElementById('navAboutBtn').classList.remove('active');

    if (homeBtn) homeBtn.classList.remove('active');
    if (historyBtn) historyBtn.classList.remove('active');
    if (additionalBtn) additionalBtn.classList.remove('active');

    const targetBtn = document.getElementById(activeBtnId);
    if (targetBtn) targetBtn.classList.add('active');
    
    const dropdown = document.getElementById('additionalDropdownContent');
    if (dropdown) dropdown.classList.remove('show');
}

// NEW HELPER: Completely hides generated results and wipes data tables on mode switch
// UPDATED HELPER: Completely wipes out both input data and generated result layouts
function resetRandomizerDisplay() {
    // 1. Flip the viewports back to input entry mode
    const entrySection = document.querySelector('.entry-section');
    if (entrySection) entrySection.style.display = 'block';
    
    const displayArea = document.getElementById('displayArea');
    if (displayArea) displayArea.style.display = 'none';

    // 2. Clear out the primary metadata input fields
    const empCountInput = document.getElementById('empCountInput');
    const inchargeNameInput = document.getElementById('inchargeName') || document.getElementById('incharge');
    const shiftDropdown = document.getElementById('shiftType');

    if (empCountInput) empCountInput.value = "";
    if (inchargeNameInput) inchargeNameInput.value = "";
    if (shiftDropdown) shiftDropdown.value = "";

    // 3. Completely clear the dynamic name input grid slots
    const grid = document.getElementById('inputGrid');
    if (grid) {
        grid.innerHTML = '<p class="hint">Enter employee count above to generate slots...</p>';
    }

    // 4. Blank out all the visible result tables
    const poolTable = document.getElementById('poolTable');
    const resultTable = document.getElementById('resultTable');
    const standbyTable = document.getElementById('standbyTable');
    
    if (poolTable) poolTable.innerHTML = "";
    if (resultTable) resultTable.innerHTML = "";
    if (standbyTable) standbyTable.innerHTML = "";
}
// Automatically close the dropdown menu if clicked anywhere else
window.addEventListener('click', () => {
    const dropdown = document.getElementById('additionalDropdownContent');
    if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
    }
});

// Consolidated Mode Options Switch Board
document.getElementById('modeMandatoryBtn').addEventListener('click', () => {
    setMenuActiveState('navAdditionalBtn');
    activeSystemMode = "mandatory"; 

    resetRandomizerDisplay(); // ─── CLEAR DATA LEAK ───
    
    const shiftDropdown = document.getElementById('shiftType');
    if (shiftDropdown) shiftDropdown.value = ""; 
    
    document.getElementById('homePage').classList.add('active-view');
    document.getElementById('historyPage').classList.remove('active-view');
    
    const mainTitle = document.getElementById('mainReportTitle');
    const percentField = document.getElementById('percent');
    if (mainTitle) {
        mainTitle.style.display = "block";
        mainTitle.innerText = "MANDATORY BA REPORT";
        mainTitle.style.color = "#d32f2f"; 
    }
    if (percentField) percentField.value = "100";
});

document.getElementById('modePsychoactiveBtn').addEventListener('click', () => {
    setMenuActiveState('navAdditionalBtn');
    activeSystemMode = "psychoactive"; 
    

    resetRandomizerDisplay(); // ─── CLEAR DATA LEAK ───

    const shiftDropdown = document.getElementById('shiftType');
    if (shiftDropdown) shiftDropdown.value = ""; 
    
    document.getElementById('homePage').classList.add('active-view');
    document.getElementById('historyPage').classList.remove('active-view');
    
    const mainTitle = document.getElementById('mainReportTitle');
    const percentField = document.getElementById('percent');
    if (mainTitle) {
        mainTitle.style.display = "block";
        mainTitle.innerText = "PSYCHOACTIVE SUBSTANCE RANDOMIZER REPORT";
        mainTitle.style.color = "#2e7d32"; 
    }
    if (percentField) percentField.value = "10";
});

document.getElementById('navHomeBtn').addEventListener('click', () => {
    setMenuActiveState('navHomeBtn');
    activeSystemMode = "home"; 
    
    resetRandomizerDisplay(); // ─── CLEAR DATA LEAK ───

    const shiftDropdown = document.getElementById('shiftType');
    if (shiftDropdown) shiftDropdown.value = ""; 
    
    document.getElementById('homePage').classList.add('active-view');
    document.getElementById('historyPage').classList.remove('active-view');
    
    const mainTitle = document.getElementById('mainReportTitle');
    const percentField = document.getElementById('percent');
    if (mainTitle) {
        mainTitle.style.display = "block";
        mainTitle.innerText = "ATCOs BA RANDOMIZER REPORT";
        mainTitle.style.color = "#003366"; 
    }
    if (percentField) percentField.value = "25";
});

document.getElementById('navHistoryBtn').addEventListener('click', () => {
    setMenuActiveState('navHistoryBtn');
    
    document.getElementById('homePage').classList.remove('active-view');
    document.getElementById('historyPage').classList.add('active-view');
    
    const mainTitle = document.getElementById('mainReportTitle');
    if (mainTitle) {
        mainTitle.style.display = "none";
    }
    
    currentHistoryPage = 1; 
    
    document.getElementById('homePage').classList.remove('active-view');
    document.getElementById('historyPage').classList.add('active-view');
    document.getElementById('historicDisplayArea').style.display = 'none';
    
    // ─── DEFAULT CURRENT DATE FILTER ───
    // 1. Grab the current date component straight from your live clock string
    const currentClockText = document.getElementById('liveClock').innerText; 
    const dateMatch = currentClockText.match(/\d{2}\s[A-Za-z]{3}\s\d{4}/);
    const todayMatchString = dateMatch ? dateMatch[0] : "";          

    // 2. Sync the calendar input box to today's date visually so the supervisor knows a filter is active
    const calendarInput = document.getElementById('historyDateFilter');
    if (calendarInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        calendarInput.value = `${yyyy}-${mm}-${dd}`;
    }

    // 3. Render only today's records on initial tab open
    readLogsAndRender(todayMatchString);
});





// ─── ABOUT TAB CLICK LISTENER ───
document.getElementById('navAboutBtn').addEventListener('click', () => {
    // 1. Highlight the About button, remove active states from the rest
    setMenuActiveState('navAboutBtn');
    
    // 2. Hide operational page views
    document.getElementById('homePage').classList.remove('active-view');
    document.getElementById('historyPage').classList.remove('active-view');
    
    // 3. Show your about page view (Ensure your HTML about page div has id="aboutPage")
    const aboutPage = document.getElementById('aboutPage');
    if (aboutPage) {
        aboutPage.classList.add('active-view');
    }
    
    // Hide the main screen title widget if visible
    const mainTitle = document.getElementById('mainReportTitle');
    if (mainTitle) {
        mainTitle.style.display = "none";
    }
});


function setMenuActiveState(activeBtnId) {
    // 1. Clear out active styling highlights from all menu headers
    if (document.getElementById('navHomeBtn')) document.getElementById('navHomeBtn').classList.remove('active');
    if (document.getElementById('navHistoryBtn')) document.getElementById('navHistoryBtn').classList.remove('active');
    if (document.getElementById('navAdditionalBtn')) document.getElementById('navAdditionalBtn').classList.remove('active');
    if (document.getElementById('navAboutBtn')) document.getElementById('navAboutBtn').classList.remove('active');
    
    // 2. MASTER LAYOUT SWITCH: Hide ALL three main pages by default
    // (This stops them from stacking or appending at the bottom of each other)
    if (document.getElementById('homePage')) {
        document.getElementById('homePage').classList.remove('active-view');
    }
    if (document.getElementById('historyPage')) {
        document.getElementById('historyPage').classList.remove('active-view');
    }
    if (document.getElementById('aboutPage')) {
        document.getElementById('aboutPage').classList.remove('active-view');
    }

    // 3. Highlight the newly clicked navbar button header
    const targetBtn = document.getElementById(activeBtnId);
    if (targetBtn) {
        targetBtn.classList.add('active');
    }
}


// -------------------------------------------------------------------------
//  2. LIVE DYNAMIC CLOCK SYSTEM (IST FORMAT)
// -------------------------------------------------------------------------
function updateClock() {
    const now = new Date();
    const options = { 
        day: '2-digit', month: 'short', year: 'numeric', 
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: true 
    };
    const clockEl = document.getElementById('liveClock');
    if (clockEl && document.getElementById('homePage').classList.contains('active-view')) {
        clockEl.innerText = now.toLocaleString('en-IN', options);
    }
}
setInterval(updateClock, 1000);
updateClock();

// -------------------------------------------------------------------------
//  3. DYNAMIC INPUT SLOT CREATION
// -------------------------------------------------------------------------
function setupInputs() {
    const countInput = document.getElementById('empCountInput');
    const grid = document.getElementById('inputGrid');
    if (!countInput || !grid) return;

    const count = parseInt(countInput.value);
    grid.innerHTML = "";
    
    if (isNaN(count) || count <= 0) {
        grid.innerHTML = '<p class="hint">Enter employee count above to generate slots...</p>';
        return;
    }

    for (let i = 1; i <= count; i++) {
        const div = document.createElement('div');
        div.className = 'cell';
        div.innerHTML = `
            <span class="cell-num">${i}</span>
            <input type="text" class="name-entry" placeholder="Employee Name">
        `;
        grid.appendChild(div);
    }
}
document.getElementById('empCountInput').addEventListener('input', setupInputs);

// -------------------------------------------------------------------------
//  4. TABLE COMPONENT RENDER HELPER
// -------------------------------------------------------------------------
function renderTable(tableId, targetList, referencePool) {
    const table = document.getElementById(tableId);
    if (!table) return;
    
    table.innerHTML = "";
    if (targetList.length === 0) {
        table.innerHTML = `<tr><td colspan="2" style="text-align:center; color:#7f8c8d; font-style:italic;">No personnel selected for this list.</td></tr>`;
        return;
    }

    targetList.forEach(name => {
        const originalIdx = referencePool.indexOf(name) + 1;
        table.innerHTML += `<tr><td class="num-cell">Employee Name : ${originalIdx}</td><td>${name}</td></tr>`;
    });
}

// -------------------------------------------------------------------------
//  5. CRYPTOGRAPHIC DATA MASKING
// -------------------------------------------------------------------------
function maskData(dataObj) {
    if (isStandalone) {
        return Buffer.from(JSON.stringify(dataObj), 'utf-8').toString('base64');
    }
    return btoa(unescape(encodeURIComponent(JSON.stringify(dataObj))));
}

// -------------------------------------------------------------------------
//  5.5 BEAUTIFUL POPUP CONFIRMATION MODAL UTILITY
// -------------------------------------------------------------------------
function showCustomConfirmModal(message, themeClass, icon, onConfirm) {
    // Remove existing modal if any lingering instances exist
    const oldModal = document.getElementById('baCustomModal');
    if (oldModal) oldModal.remove();

    // Create container elements
    const overlay = document.createElement('div');
    overlay.id = 'baCustomModal';
    overlay.className = `ba-modal-overlay theme-${themeClass}`;

    overlay.innerHTML = `
        <div class="ba-modal-box">
            <div class="ba-modal-icon">${icon}</div>
            <div class="ba-modal-text">${message}</div>
            <div class="ba-modal-actions">
                <button class="ba-modal-btn ba-btn-cancel" id="baModalCancelBtn">Cancel</button>
                <button class="ba-modal-btn ba-btn-confirm" id="baModalConfirmBtn">Proceed</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    // Event Handling
    document.getElementById('baModalCancelBtn').addEventListener('click', () => {
        overlay.remove();
    });

    document.getElementById('baModalConfirmBtn').addEventListener('click', () => {
        overlay.remove();
        onConfirm(); // Fire actual calculation process mapping rules
    });
}

// -------------------------------------------------------------------------
//  6. RANDOMIZATION SELECTION ENGINE (WITH BEAUTIFUL POPUP INTERACTION)
// -------------------------------------------------------------------------
function runSelection() {
    const currentShift = document.getElementById('shiftType').value;
    if (!currentShift) {
        alert("Please select a valid Type of Shift Duty before executing randomization.");
        return;
    }

    const nameInputs = document.querySelectorAll('.name-entry');
    let rawNames = [];
    
    nameInputs.forEach(input => {
        const value = input.value.trim();
        if (value !== "") rawNames.push(value);
    });

    if (rawNames.length === 0) {
        alert("Please enter employee names.");
        return;
    }

    // 1. EXTRACT DATE STRINGS FOR THE MESSAGE CONTEXT
    const currentClockText = document.getElementById('liveClock').innerText; 
    const dateMatch = currentClockText.match(/\d{2}\s[A-Za-z]{3}\s\d{4}/);
    const currentDatePart = dateMatch ? dateMatch[0] : "Today";          
    const shiftUpper = currentShift.toUpperCase();

    // 2. BUILD THE DYNAMIC TEXT AND ICON ACCORDING TO YOUR CURRENT SPECIFIC ACTIVE MODE
    let modalMessage = "";
    let modalTheme = "home";
    let modalIcon = "📊";

    if (activeSystemMode === "psychoactive") {
        modalMessage = "Randomize Psychoactive report?";
        modalTheme = "psychoactive";
        modalIcon = "🧪";
    } else if (activeSystemMode === "mandatory") {
        modalMessage = `Run Mandatory BA - ${currentDatePart} - ${shiftUpper} ?`;
        modalTheme = "mandatory";
        modalIcon = "🚨";
    } else {
        // Fallback or "home" state (Daily BA)
        modalMessage = `Randomize BA report for - ${currentDatePart} - ${shiftUpper} ?`;
        modalTheme = "home";
        modalIcon = "✈️";
    }

    // 3. TRIGGER VISUAL MODAL RATHER THAN EXECUTING BLINDLY
    showCustomConfirmModal(modalMessage, modalTheme, modalIcon, () => {
        // This execution loop fires ONLY if the supervisor clicks "Proceed"
        executeCoreRandomizationLogic(rawNames, currentShift, currentDatePart);
    });
}

// ─── EXTRACTED LOGIC: THIS PERFORMS THE CALCULATIONS AFTER SUPERVISOR CONFIRMS ───
function executeCoreRandomizationLogic(rawNames, currentShift, currentDatePart) {
    const empCount = rawNames.length;
    const pctInput = document.getElementById('percent');
    const pct = pctInput ? parseFloat(pctInput.value) : 25;
    const requiredTotal = Math.ceil((pct / 100) * empCount);

    let priorityPool = []; 
    let regularPool = [];  
    let fullReportList = [];

    rawNames.forEach(val => {
        let parts = val.split(" ");
        let firstName = parts[0]; 
        
        let titleCaseName = val.toLowerCase().split(' ').map(s => s.charAt(0).toUpperCase() + s.substring(1)).join(' ');

        if (firstName === firstName.toUpperCase() && firstName.length > 1) {
            priorityPool.push(titleCaseName);
        } else {
            regularPool.push(titleCaseName);
        }
        fullReportList.push(titleCaseName);
    });

    let selectedMain = [];
    let shuffledPriority = priorityPool.sort(() => 0.5 - Math.random());
    for (let p of shuffledPriority) {
        if (selectedMain.length < requiredTotal) selectedMain.push(p);
    }

    let shuffledRegular = regularPool.sort(() => 0.5 - Math.random());
    for (let r of shuffledRegular) {
        if (selectedMain.length < requiredTotal) selectedMain.push(r);
    }

    const requiredStandby = Math.ceil(selectedMain.length / 2);
    let selectedStandby = [];

    let leftoverPriority = priorityPool.filter(name => !selectedMain.includes(name));
    let leftoverRegular = regularPool.filter(name => !selectedMain.includes(name));

    let shuffledLeftoverPriority = leftoverPriority.sort(() => 0.5 - Math.random());
    for (let p of shuffledLeftoverPriority) {
        if (selectedStandby.length < requiredStandby) selectedStandby.push(p);
    }

    let shuffledLeftoverRegular = leftoverRegular.sort(() => 0.5 - Math.random());
    for (let r of shuffledLeftoverRegular) {
        if (selectedStandby.length < requiredStandby) selectedStandby.push(r);
    }

    const entrySection = document.querySelector('.entry-section');
    if (entrySection) entrySection.style.display = 'none';
    document.getElementById('displayArea').style.display = 'block';

    renderTable("poolTable", fullReportList, fullReportList);
    renderTable("resultTable", selectedMain, fullReportList);
    renderTable("standbyTable", selectedStandby, fullReportList);

    // ─── STANDBY VISIBILITY MANAGER ───
    // Find the parent container card or wrapper that holds your standby table
    const standbyContainer = document.getElementById('standbyTable').closest('.card') || 
                             document.getElementById('standbyTable').parentElement;

    if (standbyContainer) {
        if (activeSystemMode === "mandatory" || activeSystemMode === "psychoactive") {
            // Hides the element completely from view and print templates
            standbyContainer.style.display = "none"; 
        } else {
            // Keeps it fully visible for the normal Daily Shift BA mode
            standbyContainer.style.display = "block"; 
        }
    }

    saveToDatabaseLog(fullReportList, selectedMain, selectedStandby, empCount, pct);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Bind click button handler cleanly to primary activation hook
document.getElementById('executeBtn').addEventListener('click', runSelection);

// -------------------------------------------------------------------------
//  6. RANDOMIZATION SELECTION ENGINE
// -------------------------------------------------------------------------
// function runSelection() {
//     const currentShift = document.getElementById('shiftType').value;
//     if (!currentShift) {
//         alert("Please select a valid Type of Shift Duty before executing randomization.");
//         return;
//     }
//     const nameInputs = document.querySelectorAll('.name-entry');
//     let rawNames = [];
    
//     nameInputs.forEach(input => {
//         const value = input.value.trim();
//         if (value !== "") rawNames.push(value);
//     });

//     if (rawNames.length === 0) {
//         alert("Please enter employee names.");
//         return;
//     }

//     const empCount = rawNames.length;
//     const pctInput = document.getElementById('percent');
//     const pct = pctInput ? parseFloat(pctInput.value) : 25;
//     const requiredTotal = Math.ceil((pct / 100) * empCount);

//     let priorityPool = []; 
//     let regularPool = [];  
//     let fullReportList = [];

//     rawNames.forEach(val => {
//         let parts = val.split(" ");
//         let firstName = parts[0]; 
        
//         let titleCaseName = val.toLowerCase().split(' ').map(s => s.charAt(0).toUpperCase() + s.substring(1)).join(' ');

//         if (firstName === firstName.toUpperCase() && firstName.length > 1) {
//             priorityPool.push(titleCaseName);
//         } else {
//             regularPool.push(titleCaseName);
//         }
//         fullReportList.push(titleCaseName);
//     });

//     let selectedMain = [];
//     let shuffledPriority = priorityPool.sort(() => 0.5 - Math.random());
//     for (let p of shuffledPriority) {
//         if (selectedMain.length < requiredTotal) selectedMain.push(p);
//     }

//     let shuffledRegular = regularPool.sort(() => 0.5 - Math.random());
//     for (let r of shuffledRegular) {
//         if (selectedMain.length < requiredTotal) selectedMain.push(r);
//     }

//     const requiredStandby = Math.ceil(selectedMain.length / 2);
//     let selectedStandby = [];

//     let leftoverPriority = priorityPool.filter(name => !selectedMain.includes(name));
//     let leftoverRegular = regularPool.filter(name => !selectedMain.includes(name));

//     let shuffledLeftoverPriority = leftoverPriority.sort(() => 0.5 - Math.random());
//     for (let p of shuffledLeftoverPriority) {
//         if (selectedStandby.length < requiredStandby) selectedStandby.push(p);
//     }

//     let shuffledLeftoverRegular = leftoverRegular.sort(() => 0.5 - Math.random());
//     for (let r of shuffledLeftoverRegular) {
//         if (selectedStandby.length < requiredStandby) selectedStandby.push(r);
//     }

//     const entrySection = document.querySelector('.entry-section');
//     if (entrySection) entrySection.style.display = 'none';
//     document.getElementById('displayArea').style.display = 'block';
// renderTable("poolTable", fullReportList, fullReportList);
//     renderTable("resultTable", selectedMain, fullReportList);
//     renderTable("standbyTable", selectedStandby, fullReportList);

    // 1. Commit database log silently to the storage device
    // saveToDatabaseLog(fullReportList, selectedMain, selectedStandby, empCount, pct);

    // 2. CRITICAL MATCHING FIX: Force the system to instantly re-read the file 
    // This updates the internal memory grid so the next dropdown change sees the lock!
//     if (typeof readLogsAndRender === "function") {
//         readLogsAndRender();
//     }

//     window.scrollTo({ top: 0, behavior: 'smooth' });
// }
// document.getElementById('executeBtn').addEventListener('click', runSelection);





// -------------------------------------------------------------------------
//  7. SYSTEM SECURE LOG STORAGE & REALTIME SYNC
// -------------------------------------------------------------------------
// -------------------------------------------------------------------------
//  7. SYSTEM SECURE LOG STORAGE & REALTIME SYNC (ERROR-PROOFED)
// -------------------------------------------------------------------------
function saveToDatabaseLog(pool, main, standby, empCount, percent) {
    const timestamp = document.getElementById('liveClock').innerText;
    const shiftType = document.getElementById('shiftType').value;
    
    // SAFE ELEMENT EXTRACTION: Prevents script crashes if an ID is missing on screen
    const inchargeEl = document.getElementById('inchargeName') || document.getElementById('incharge');
    const incharge = inchargeEl ? (inchargeEl.value || "Not Specified") : "Not Specified";

    // Standardize the protocol strings completely
    let officialReportType = "Daily Shift BA"; 
    if (activeSystemMode === "mandatory") officialReportType = "Mandatory BA Report";
    if (activeSystemMode === "psychoactive") officialReportType = "Psychoactive Substance Randomization Report";

    let rawBlueprint = {
        id: Date.now(), 
        timestamp: timestamp,
        randomizationType: officialReportType, 
        shiftType: shiftType,
        incharge: incharge,
        empCount: empCount,
        percent: percent,
        pool: pool,
        main: main,
        standby: standby
    };

    if (isStandalone && fsModule) {
        try {
            let existingLogs = [];
            if (fsModule.existsSync(vaultFilePath)) {
                let fileContent = fsModule.readFileSync(vaultFilePath, 'utf-8');
                if (fileContent.trim() !== "") {
                    existingLogs = unmaskData(fileContent);
                }
            }

            existingLogs.unshift(rawBlueprint);
            let lockedDataBlock = maskData(existingLogs);
            fsModule.writeFileSync(vaultFilePath, lockedDataBlock, 'utf-8');
            console.log("Log saved successfully.");
        } catch (err) {
            console.error("Critical vault write fault encountered:", err);
        }
    } else {
        let localData = localStorage.getItem('AAI_BA_Local_Vault');
        let existingLogs = localData ? JSON.parse(localData) : [];
        existingLogs.unshift(rawBlueprint);
        localStorage.setItem('AAI_BA_Local_Vault', JSON.stringify(existingLogs));
    }

    // IMMEDIATELY FORCES RE-READ INTO MEMORY SO ACCIDENTALLY CLICKING DROPDOWN DETECTS LOCK
    if (typeof readLogsAndRender === "function") {
        readLogsAndRender();
    }
}

// -------------------------------------------------------------------------
//  8. HISTORY LOG RENDERING ENGINE
// -------------------------------------------------------------------------
function unmaskData(maskedString) {
    if (isStandalone) {
        return JSON.parse(Buffer.from(maskedString, 'base64').toString('utf-8'));
    }
    return JSON.parse(decodeURIComponent(escape(atob(maskedString))));
}

function readLogsAndRender(dateFilterMatchString = "") {
    const logBody = document.getElementById('historyLogBody'); 
    if (!logBody) return;

    logBody.innerHTML = "";
    let history = [];

    // 1. Pull data cleanly from files or localStorage
    if (isStandalone && fsModule) {
        if (fsModule.existsSync(vaultFilePath)) {
            try {
                let fileContent = fsModule.readFileSync(vaultFilePath, 'utf-8');
                if (fileContent.trim() !== "") {
                    history = unmaskData(fileContent);
                }
            } catch (err) {
                logBody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:#dc3545; font-weight:bold; padding:20px;">Database Integrity Fault.</td></tr>`;
                return;
            }
        }
    } else {
        let localData = localStorage.getItem('AAI_BA_Local_Vault'); 
        history = localData ? JSON.parse(localData) : [];
    }

    // 2. Apply your date filter if one is active
    if (dateFilterMatchString) {
        history = history.filter(record => record.timestamp.includes(dateFilterMatchString));
    }

    // ─── PAGINATION SETUP ───
    const recordsPerPage = 5;
    const totalRecords = history.length;
    const totalPages = Math.ceil(totalRecords / recordsPerPage) || 1;

    if (currentHistoryPage > totalPages) {
        currentHistoryPage = totalPages;
    }

    // Slice the master logs array into chunks of 5 rows
    const startIndex = (currentHistoryPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    const pageRecords = history.slice(startIndex, endIndex);

    if (history.length === 0) {
        logBody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:#7f8c8d; font-style:italic; padding:20px;">No historical shift reports found matching criteria.</td></tr>`;
        renderPaginationControls(totalPages, dateFilterMatchString);
        return;
    }

    // 3. Loop through and render the 5 records for the active page
    pageRecords.forEach((record, index) => {
        const rawType = record.randomizationType || "Daily Shift BA";
        
        let displayType = rawType;
        let badgeColor = "#003366"; 
        
        if (rawType === "Daily Shift BA" || rawType === "DAILY SHIFT BA") {
            displayType = "ATCOS BA RANDOMIZER REPORT";
            badgeColor = "#003366";
        } else if (rawType === "Mandatory BA Report" || rawType === "MANDATORY BA SCREENING") {
            displayType = "MANDATORY BA REPORT";
            badgeColor = "#d32f2f"; 
        } else if (rawType === "Psychoactive Substance Randomization Report" || rawType === "Psychoactive Substance Randomization") {
            displayType = "PSYCHOACTIVE SUBSTANCE RANDOMIZER REPORT";
            badgeColor = "#2e7d32"; 
        }

        const displayIndex = startIndex + index + 1;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${displayIndex}</strong></td>
            <td>${record.timestamp}</td>
            <td><span style="font-family: Arial, sans-serif; font-weight: 700; color: ${badgeColor};">${displayType}</span></td>
            <td>${record.shiftType}</td>
            <td>${record.incharge}</td>
            <td>${record.pool.length} ATCOs</td>
            <td style="color:#28a745; font-weight:600;">${record.main.length} Selected</td>
            <td style="color:#e67e22; font-weight:600;">${record.standby ? record.standby.length : 0} Selected</td>
            <td class="no-print">
                <button class="view-log-btn" onclick="loadHistoricRecord(${record.id})">View Report</button>
            </td>
        `;
        logBody.appendChild(tr);
    });

    // 4. Fire the page layout number button drawer
    renderPaginationControls(totalPages, dateFilterMatchString);
}
function renderPaginationControls(totalPages, filterDateString) {
    let navContainer = document.getElementById('historyPaginationNav');
    
    if (!navContainer) {
        navContainer = document.createElement('div');
        navContainer.id = 'historyPaginationNav';
        navContainer.className = 'no-print';
        navContainer.style.cssText = "display: flex; justify-content: center; align-items: center; gap: 8px; margin-top: 20px; font-family: Arial, sans-serif;";
        
        // Target your exact table structure securely
        const targetTable = document.getElementById('historyLogBody').closest('table');
        if (targetTable && targetTable.parentElement) {
            targetTable.parentElement.appendChild(navContainer);
        }
    }
    
    navContainer.innerHTML = "";

    // If there's only 1 page of data, we don't need to show navigation layout
    if (totalPages <= 1) return;

    const createButton = (label, targetPage, isCurrent = false, isDisabled = false) => {
        const btn = document.createElement('button');
        btn.innerText = label;
        btn.disabled = isDisabled;
        
        btn.style.cssText = `
            padding: 6px 12px;
            border: 1px solid #ccc;
            background: ${isCurrent ? '#003366' : '#fff'};
            color: ${isCurrent ? '#fff' : '#333'};
            cursor: ${isDisabled ? 'not-allowed' : 'pointer'};
            font-weight: ${isCurrent ? 'bold' : 'normal'};
            border-radius: 4px;
            opacity: ${isDisabled ? '0.5' : '1'};
            transition: all 0.2s;
        `;
        
        if (!isDisabled && !isCurrent) {
            btn.onmouseenter = () => btn.style.backgroundColor = '#f0f0f0';
            btn.onmouseleave = () => btn.style.backgroundColor = '#fff';
            btn.onclick = () => {
                currentHistoryPage = targetPage;
                readLogsAndRender(filterDateString);
            };
        }
        return btn;
    };

    // 1. Previous Page Arrow
    navContainer.appendChild(createButton("<", currentHistoryPage - 1, false, currentHistoryPage === 1));

    // 2. Dynamic Page Number Buttons
    for (let i = 1; i <= totalPages; i++) {
        navContainer.appendChild(createButton(i, i, i === currentHistoryPage));
    }

    // 3. Next Page Arrow
    navContainer.appendChild(createButton(">", currentHistoryPage + 1, false, currentHistoryPage === totalPages));
}
// function readLogsAndRender(dateFilterMatchString = null) {
//     const logBody = document.getElementById('historyLogBody');
//     if (!logBody) return;

//     logBody.innerHTML = "";
//     let history = [];

//     if (isStandalone && fsModule) {
//         if (fsModule.existsSync(vaultFilePath)) {
//             try {
//                 let fileContent = fsModule.readFileSync(vaultFilePath, 'utf-8');
//                 if (fileContent.trim() !== "") {
//                     history = unmaskData(fileContent);
//                 }
//             } catch (err) {
//                 logBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#dc3545; font-weight:bold; padding:20px;">Database Integrity Fault.</td></tr>`;
//                 return;
//             }
    //     }
    // } else {
    //     let localData = localStorage.getItem('AAI_BA_Local_Vault');
    //     history = localData ? JSON.parse(localData) : [];
    // }

    // if (dateFilterMatchString) {
    //     history = history.filter(record => record.timestamp.includes(dateFilterMatchString));
    // }

    // if (history.length === 0) {
    //     logBody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:#7f8c8d; font-style:italic; padding:20px;">No historical shift reports found matching criteria.</td></tr>`;
    //     return;
    // }

    // history.forEach((record, index) => {
    //     const rawType = record.randomizationType || "Daily Shift BA";
        
    //     // COSMETIC MAPPING: Translate backend database keys to perfect UI screen headings
    //     let displayType = rawType;
    //     let badgeColor = "#003366"; // Default Blue for Home mode
        
    //     if (rawType === "Daily Shift BA" || rawType === "DAILY SHIFT BA") {
    //         displayType = "ATCOS BA RANDOMIZER REPORT";
    //         badgeColor = "#003366";
    //     } else if (rawType === "Mandatory BA Report" || rawType === "MANDATORY BA SCREENING") {
    //         displayType = "MANDATORY BA REPORT";
    //         badgeColor = "#d32f2f"; // Emergency Red
    //     } else if (rawType === "Psychoactive Substance Randomization Report" || rawType === "Psychoactive Substance Randomization") {
    //         displayType = "PSYCHOACTIVE SUBSTANCE RANDOMIZER REPORT";
//             badgeColor = "#2e7d32"; // Clinical Green
//         }

//         const tr = document.createElement('tr');
//         tr.innerHTML = `
//             <td><strong>${index + 1}</strong></td>
//             <td>${record.timestamp}</td>
//             <td><span style="font-family: Arial, sans-serif; font-weight: 700; color: ${badgeColor};">${displayType}</span></td>
//             <td>${record.shiftType}</td>
//             <td>${record.incharge}</td>
//             <td>${record.pool.length} ATCOs</td>
//             <td style="color:#28a745; font-weight:600;">${record.main.length} Selected</td>
//             <td style="color:#e67e22; font-weight:600;">${record.standby ? record.standby.length : 0} Selected</td>
//             <td class="no-print">
//                 <button class="view-log-btn" onclick="loadHistoricRecord(${record.id})">View Report</button>
//             </td>
//         `;
//         logBody.appendChild(tr);
//     });
// }

// -------------------------------------------------------------------------
//  9. CALENDAR FILTERS
// -------------------------------------------------------------------------
document.getElementById('applyFilterBtn').addEventListener('click', () => {
    const filterValue = document.getElementById('historyDateFilter').value;
    if (!filterValue) return alert("Please select a date from the calendar first.");

    const filterDateObj = new Date(filterValue);
    const targetDay = String(filterDateObj.getDate()).padStart(2, '0');
    const targetMonth = filterDateObj.toLocaleString('en-IN', { month: 'short' });
    const targetYear = filterDateObj.getFullYear();
    const formattedMatchString = `${targetDay} ${targetMonth} ${targetYear}`;

    document.getElementById('historicDisplayArea').style.display = 'none';
    currentHistoryPage = 1;
    readLogsAndRender(formattedMatchString);
});

document.getElementById('resetFilterBtn').addEventListener('click', () => {
    document.getElementById('historyDateFilter').value = "";
    document.getElementById('historicDisplayArea').style.display = 'none';
    readLogsAndRender();
});

// -------------------------------------------------------------------------
//  10. ARCHIVED VISUAL REPORT VIEW LOADER (PRINT READY TITLE STAMPING)
// -------------------------------------------------------------------------
window.loadHistoricRecord = function(recordId) {
    let history = [];

    if (isStandalone && fsModule) {
        if (fsModule.existsSync(vaultFilePath)) {
            let fileContent = fsModule.readFileSync(vaultFilePath, 'utf-8');
            history = unmaskData(fileContent);
        }
    } else {
        let localData = localStorage.getItem('AAI_BA_Local_Vault');
        history = localData ? JSON.parse(localData) : [];
    }

    let record = history.find(item => item.id === recordId);
    if (!record) return alert("Archived report reference index matched a blank sector.");

    document.getElementById('histLogClock').innerText = record.timestamp;
    document.getElementById('histLogShift').innerText = record.shiftType;
    document.getElementById('histLogIncharge').innerText = record.incharge;
    document.getElementById('histLogEmpCount').innerText = record.empCount || record.pool.length;
    document.getElementById('histLogPercent').innerText = record.percent || 25;

    // Stamp the exact report title dynamically right inside the printable viewer
    // Stamp the exact report title dynamically right inside the printable viewer
    // Stamp the exact report title dynamically right inside the printable viewer
    const logReportType = record.randomizationType || "Daily Shift BA";
    
    // SAFE FALLBACKS: Tries every possible ID your HTML might be using for the title
    const titleWidget = document.getElementById('histLogTitle') || 
                        document.getElementById('mainReportTitle') || 
                        document.getElementById('reportTitle');
                        
    if (titleWidget) {
        let cleanPrintTitle = logReportType.toUpperCase();
        
        if (logReportType === "Daily Shift BA" || logReportType === "DAILY SHIFT BA") {
            cleanPrintTitle = "ATCOS BA RANDOMIZER REPORT";
        } else if (logReportType === "Mandatory BA Report") {
            cleanPrintTitle = "MANDATORY BA REPORT";
        } else if (logReportType === "Psychoactive Substance Randomization Report") {
            cleanPrintTitle = "PSYCHOACTIVE SUBSTANCE RANDOMIZER REPORT";
        }
        
        // 1. Write the clean text heading
        titleWidget.innerText = cleanPrintTitle;
        
        // 2. Clear out any hidden styling rules hiding the text
        titleWidget.style.display = "block";
        titleWidget.style.visibility = "visible";
        
        // 3. Force the modern sans-serif typography directly onto the element
        titleWidget.style.setProperty('font-family', 'Times Roman', 'important');
        titleWidget.style.setProperty('font-weight', '700', 'important');
    }

    renderTable("histPoolTable", record.pool, record.pool);
    renderTable("histResultTable", record.main, record.pool);
    renderTable("histStandbyTable", record.standby, record.pool);

    // ─── ARCHIVE STANDBY VISIBILITY MANAGER ───
        // Find the parent container card or wrapper that holds your history standby table
        const histStandbyContainer = document.getElementById('histStandbyTable').closest('.card') || 
                                     document.getElementById('histStandbyTable').parentElement;

        if (histStandbyContainer) {
            // Read the structural report type saved in the log record
            const archivedType = record.randomizationType || "Daily Shift BA";
            
            if (archivedType === "Mandatory BA Report" || archivedType === "Psychoactive Substance Randomization Report") {
                // Hide it completely for archived Mandatory and Psychoactive runs
                histStandbyContainer.style.display = "none";
            } else {
                // Ensure it stays visible for standard Daily Shift BA logs
                histStandbyContainer.style.display = "block";
            }
        }

    const viewerContainer = document.getElementById('historicDisplayArea');
    viewerContainer.style.display = 'block';
    viewerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

// -------------------------------------------------------------------------
//  11. IMMEDIATE SHIFT LOCK VERIFICATION LISTENER (IDENTICAL TO BA LOGIC)
// -------------------------------------------------------------------------
document.getElementById('shiftType').addEventListener('change', function() {
    if (activeSystemMode === "mandatory") return; 
    const selectedShift = this.value;
    if (!selectedShift) return; 

    // 1. Get the exact date string format from your clock
    const currentClockText = document.getElementById('liveClock').innerText; 
    const currentDatePart = currentClockText.split(',')[0].trim();          

    // 2. Read logs from storage
    let historyRecords = [];
    if (isStandalone && fsModule) {
        if (fsModule.existsSync(vaultFilePath)) {
            try {
                let fileContent = fsModule.readFileSync(vaultFilePath, 'utf-8');
                if (fileContent.trim() !== "") {
                    historyRecords = unmaskData(fileContent);
                }
            } catch (err) {
                console.error("Database reading error:", err);
            }
        }
    } else {
        let localData = localStorage.getItem('AAI_BA_Local_Vault');
        historyRecords = localData ? JSON.parse(localData) : [];
    }

    // 3. Define expected target string based exactly on active selection
    let expectedType = "Daily Shift BA";
    if (activeSystemMode === "psychoactive") {
        expectedType = "Psychoactive Substance Randomization Report";
    }

    // 4. SCAN USING THE EXACT SAME INSENSITIVE AND FALLBACK RULES AS BA RANDOMIZER
    const shiftAlreadyExecuted = historyRecords.some(record => {
        if (!record.timestamp || !record.shiftType) return false;

        const recordDatePart = record.timestamp.split(',')[0].trim();
        
        // Exact 1:1 match string comparison used by BA system
        const matchesDateAndShift = (recordDatePart === currentDatePart && record.shiftType === selectedShift);
        if (!matchesDateAndShift) return false;

        // The exact fallback logic that makes BA Randomization never break:
        const recordType = record.randomizationType || "Daily Shift BA";

        return recordType === expectedType;
    });

    // 5. Block if match is found
    if (shiftAlreadyExecuted) {
        alert(`❌ SHIFT LOCKED:\n\nThe "${selectedShift}" shift for ${currentDatePart} has already been executed under this tracking profile.\n\nPlease check the "History Logs" tab to view or print the official report.`);
        this.value = "";
    }
});

