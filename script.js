// ตัวแปรสำหรับเก็บสถานะ
let users = JSON.parse(localStorage.getItem('math_factory_users')) || {};
let loggedInUser = null;
let currentSubject = 'math'; 

// สำหรับ Generator Logic
const totalPages = 20; // จำนวนหน้าสูงสุดที่ WorkGen รองรับ
const numProblemsPerMathPage = 10; // จำนวนข้อต่อหน้าสำหรับคณิตศาสตร์
const numProblemsPerEnglishPage = 10; // จำนวนข้อต่อหน้าสำหรับภาษาอังกฤษ

// MODIFIED: Vocabulary Data Structure into Sets (แต่ละ Set มี 10-50 คำ)
// VOCAB_SETS คือชุดคำศัพท์ที่ผู้ใช้จะเลือก
const VOCAB_SETS = {
    'basic_10': {
        name: 'ชุดคำศัพท์พื้นฐาน',
        words: [ // 10 คำ (10-50 คำ)
            { word: "Apple", pronunciation: "แอพ-เพิล", meaning: "แอปเปิล" },
            { word: "Book", pronunciation: "บุ๊ค", meaning: "หนังสือ" },
            { word: "Cat", pronunciation: "แคท", meaning: "แมว" },
            { word: "Dog", pronunciation: "ด็อก", meaning: "สุนัข" },
            { word: "House", pronunciation: "เฮ้าส์", meaning: "บ้าน" },
            { word: "School", pronunciation: "สคูล", meaning: "โรงเรียน" },
            { word: "Table", pronunciation: "เทเบิ้ล", meaning: "โต๊ะ" },
            { word: "Friend", pronunciation: "เฟรนด์", meaning: "เพื่อน" },
            { word: "Happy", pronunciation: "แฮป-ปี้", meaning: "มีความสุข" },
            { word: "Water", pronunciation: "วอ-เทอร์", meaning: "น้ำ" },
        ]
    },
    'intermediate_35': {
        name: 'ชุดคำศัพท์ระดับกลาง',
        words: [ // 35 คำ (10-50 คำ)
            { word: "Begin", pronunciation: "บิกิน", meaning: "เริ่มต้น" },
            { word: "Change", pronunciation: "เชนจ์", meaning: "เปลี่ยนแปลง" },
            { word: "Decide", pronunciation: "ดีไซด์", meaning: "ตัดสินใจ" },
            { word: "Effect", pronunciation: "เอฟเฟกท์", meaning: "ผลกระทบ" },
            { word: "Family", pronunciation: "แฟ-มิ-ลี่", meaning: "ครอบครัว" },
            { word: "Great", pronunciation: "เกรท", meaning: "ยอดเยี่ยม" },
            { word: "Idea", pronunciation: "ไอเดีย", meaning: "ความคิด" },
            { word: "Join", pronunciation: "จอยน์", meaning: "เข้าร่วม" },
            { word: "Know", pronunciation: "โนว์", meaning: "รู้" },
            { word: "Listen", pronunciation: "ลิส-เซิ่น", meaning: "ฟัง" },
            { word: "Minute", pronunciation: "มิ-นิท", meaning: "นาที" },
            { word: "Need", pronunciation: "นีด", meaning: "ต้องการ" },
            { word: "Office", pronunciation: "ออฟ-ฟิศ", meaning: "สำนักงาน" },
            { word: "People", pronunciation: "พี-เพิล", meaning: "ผู้คน" },
            { word: "Question", pronunciation: "เควส-เชิ่น", meaning: "คำถาม" },
            { word: "Result", pronunciation: "รี-ซัลท์", meaning: "ผลลัพธ์" },
            { word: "Strong", pronunciation: "สตรอง", meaning: "แข็งแรง" },
            { word: "Travel", pronunciation: "ทราเวล", meaning: "เดินทาง" },
            { word: "Understand", pronunciation: "อัน-เดอร์-สแตนด์", meaning: "เข้าใจ" },
            { word: "Visit", pronunciation: "วิสิท", meaning: "เยี่ยมชม" },
            { word: "World", pronunciation: "เวิร์ลด์", meaning: "โลก" },
            { word: "Young", pronunciation: "ยัง", meaning: "หนุ่มสาว" },
            { word: "Zero", pronunciation: "ซีโร่", meaning: "ศูนย์" },
            { word: "Always", pronunciation: "ออล-เวส์", meaning: "เสมอ" },
            { word: "Better", pronunciation: "เบท-เทอร์", meaning: "ดีกว่า" },
            { word: "Catch", pronunciation: "แคทช์", meaning: "จับ" },
            { word: "Dark", pronunciation: "ดาร์ค", meaning: "มืด" },
            { word: "Early", pronunciation: "เออร์ลี่", meaning: "เช้าตรู่" },
            { word: "Fast", pronunciation: "ฟาสท์", meaning: "เร็ว" },
            { word: "Good", pronunciation: "กู๊ด", meaning: "ดี" },
            { word: "Hour", pronunciation: "อาวเวอร์", meaning: "ชั่วโมง" },
            { word: "Important", pronunciation: "อิม-พอท-เทินท์", meaning: "สำคัญ" },
            { word: "Keep", pronunciation: "คีพ", meaning: "เก็บรักษา" },
            { word: "Light", pronunciation: "ไลท์", meaning: "แสง" },
            { word: "Move", pronunciation: "มูฟ", meaning: "เคลื่อนที่" },
        ]
    }
    // เพิ่มชุดคำศัพท์อื่นๆ ที่นี่
};

// --- UTILITY FUNCTIONS ---

function getRandom(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function showMessage(type, title, message) {
    console.log(`[${type.toUpperCase()}] ${title}: ${message}`);
    alert(`${title}\n${message}`);
}

function calculateAnswer(num1, num2, operation) {
    switch (operation) {
        case '+': return num1 + num2;
        case '-': return num1 - num2;
        case '*': return num1 * num2;
        case '÷': 
            if (num1 % num2 === 0) {
                return num1 / num2;
            }
            return 'N/A';
        default: return 'N/A';
    }
}

// --- USER/AUTH MANAGEMENT ---

function preLoadTestUser() {
    if (!users['test']) {
        users['test'] = { password: '123', email: 'test@example.com' };
        localStorage.setItem('math_factory_users', JSON.stringify(users));
        console.log("Test user 'test/123' pre-loaded.");
    }
}

function handleLogout() {
    loggedInUser = null;
    localStorage.removeItem('current_user');
    showMessage('info', 'ออกจากระบบ', 'คุณออกจากระบบเรียบร้อยแล้ว');
    window.showView('login');
}

function checkLoginStatus() {
    const storedUser = localStorage.getItem('current_user');
    if (storedUser && users[storedUser]) {
        loggedInUser = storedUser;
        window.showView('main-app'); 
        
        const homeLink = document.querySelector('.nav-home');
        if(homeLink) {
            homeLink.click(); 
        }

    } else {
        window.showView('login');
    }
}


// --- GENERATOR LOGIC ---

function createMathWorksheet() {
    const baseNum1 = parseInt(document.getElementById('base-num1').value);
    const baseNum2 = parseInt(document.getElementById('base-num2').value);
    const operation = document.getElementById('operation-select').value;
    
    if (isNaN(baseNum1) || isNaN(baseNum2)) {
        showMessage('error', 'ข้อผิดพลาด', 'กรุณากรอกตัวเลขให้ถูกต้อง');
        return;
    }

    const problems = [];
    const totalProblems = totalPages * numProblemsPerMathPage;

    // 1. Generate ALL problems and answers
    for (let p = 0; p < totalProblems; p++) {
        let num1, num2, answer;
        let problemText;
        
        do {
            num1 = getRandom(Math.min(baseNum1, baseNum2), Math.max(baseNum1, baseNum2));
            num2 = getRandom(1, Math.min(baseNum1, baseNum2));
            answer = calculateAnswer(num1, num2, operation);
            problemText = `${num1} ${operation} ${num2} =`;
        } while (operation === '/' && num1 % num2 !== 0); 

        problems.push({ text: problemText, answer: answer });
    }

    // 2. Rendering Problem Pages
    const worksheetContainer = document.getElementById('worksheet-container');
    worksheetContainer.innerHTML = ''; 
    
    for (let page = 1; page <= totalPages; page++) {
        const pageDiv = document.createElement('div');
        pageDiv.className = 'worksheet-page';
        pageDiv.innerHTML = `<h3>ใบงานคณิตศาสตร์ - หน้า ${page}</h3><ul class="problem-list"></ul>`;
        const problemList = pageDiv.querySelector('.problem-list');
        
        const startIndex = (page - 1) * numProblemsPerMathPage;
        const endIndex = startIndex + numProblemsPerMathPage;

        for (let i = startIndex; i < endIndex; i++) {
            const problem = problems[i];
            const listItem = document.createElement('li');
            listItem.textContent = problem.text;
            problemList.appendChild(listItem);
        }
        worksheetContainer.appendChild(pageDiv);
    }
    
    // 3. Rendering Answer Key Page 
    const answerPageDiv = document.createElement('div');
    answerPageDiv.className = 'worksheet-page answer-key';
    answerPageDiv.innerHTML = `<h3>เฉลยใบงานคณิตศาสตร์</h3><ul class="problem-list"></ul>`;
    const answerList = answerPageDiv.querySelector('.problem-list');

    problems.forEach((problem, index) => {
        const listItem = document.createElement('li');
        listItem.textContent = `${index + 1}. ${problem.text} ${problem.answer}`; 
        answerList.appendChild(listItem);
    });
    
    worksheetContainer.appendChild(answerPageDiv);

    showMessage('success', 'สร้างสำเร็จ', 'สร้างใบงานคณิตศาสตร์พร้อมเฉลยแล้ว');
}

// MODIFIED: เปลี่ยน Logic ให้รับค่าจาก Dropdown (เลือกชุดคำศัพท์)
function createEnglishWorksheet() {
    const selectedSetId = document.getElementById('vocab-set-select').value;
    const selectedSet = VOCAB_SETS[selectedSetId];

    if (!selectedSet) {
        showMessage('error', 'ข้อผิดพลาด', 'กรุณาเลือกชุดคำศัพท์ที่ต้องการ');
        return;
    }
    
    // จำนวนคำศัพท์คือจำนวนคำในชุดที่เลือก
    const numProblems = selectedSet.words.length;
    const worksheetContainer = document.getElementById('worksheet-container');
    worksheetContainer.innerHTML = '';
    
    // 1. Randomly shuffle the words in the selected set
    // การสุ่มแบบไม่ Fix คือการสุ่มสลับลำดับคำศัพท์ในชุดที่เลือก
    const wordList = selectedSet.words;
    
    const shuffledVocab = wordList
        .sort(() => 0.5 - Math.random()); // Shuffle the word list from the selected set

    const actualTotalPages = Math.ceil(numProblems / numProblemsPerEnglishPage); 
    
    // 2. Rendering Problem Pages (Hide the meaning)
    for (let page = 1; page <= actualTotalPages; page++) {
        const pageDiv = document.createElement('div');
        pageDiv.className = 'worksheet-page';
        // แสดงชื่อชุดคำศัพท์ที่เลือก
        pageDiv.innerHTML = `<h3>ใบงานภาษาอังกฤษ - ${selectedSet.name} (หน้า ${page} จาก ${actualTotalPages})</h3><table class="english-vocab-table"><thead><tr><th>คำศัพท์</th><th>คำแปล</th><th>คำอ่าน</th></tr></thead><tbody></tbody></table>`;
        const tableBody = pageDiv.querySelector('tbody');
        
        const startIndex = (page - 1) * numProblemsPerEnglishPage;
        const endIndex = Math.min(startIndex + numProblemsPerEnglishPage, shuffledVocab.length);
        
        for (let i = startIndex; i < endIndex; i++) {
            const vocab = shuffledVocab[i];
            const row = document.createElement('tr');
            row.innerHTML = `<td>${vocab.word}</td><td>...................................</td><td>(${vocab.pronunciation})</td>`; 
            tableBody.appendChild(row);
        }
        
        if (tableBody.childElementCount > 0) {
            worksheetContainer.appendChild(pageDiv);
        }
    }

    // 3. Rendering Answer Key Page 
    const answerPageDiv = document.createElement('div');
    answerPageDiv.className = 'worksheet-page answer-key';
    answerPageDiv.innerHTML = `<h3>เฉลยใบงานภาษาอังกฤษ - ${selectedSet.name}</h3><table class="english-vocab-table"><thead><tr><th>คำศัพท์</th><th>คำแปล</th><th>คำอ่าน</th></tr></thead><tbody></tbody></table>`;
    const answerTableBody = answerPageDiv.querySelector('tbody');

    shuffledVocab.forEach(vocab => {
        const row = document.createElement('tr');
        row.innerHTML = `<td>${vocab.word}</td><td>${vocab.meaning}</td><td>(${vocab.pronunciation})</td>`;
        answerTableBody.appendChild(row);
    });

    worksheetContainer.appendChild(answerPageDiv);

    showMessage('success', 'สร้างสำเร็จ', `สร้างใบงานคำศัพท์ ${numProblems} คำพร้อมเฉลยแล้ว (${actualTotalPages} หน้า)`);
}

// --- INITIALIZATION ---

const elements = {
    tabButtons: document.querySelectorAll('.tab-button'),
    mathPanel: document.getElementById('math-generator-panel'),
    englishPanel: document.getElementById('english-generator-panel'),
    generateButton: document.getElementById('generate-button'),
    backToSetupButton: document.getElementById('back-to-setup'),
    printButton: document.getElementById('print-button'),
};

const navElements = {
    mainNav: document.getElementById('main-nav'),
    navLinks: document.querySelectorAll('#main-nav .nav-link'),
};

// --- VIEW MANAGEMENT ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.style.display = 'none';
        screen.classList.remove('active');
    });

    const screen = document.getElementById(screenId);
    if (screen) {
        screen.style.display = 'flex'; 
        screen.classList.add('active');
    }
    
    const header = document.getElementById('main-header');
    if (screenId === 'setup-screen' || screenId === 'worksheet-screen' || screenId === 'profile-screen') {
        header.style.display = 'flex';
        document.getElementById('current-user-display').textContent = loggedInUser || 'ผู้ใช้งาน';
        const profileUserDisplay = document.getElementById('profile-user-display');
        if (profileUserDisplay) {
            profileUserDisplay.textContent = loggedInUser || 'ผู้ใช้งาน';
        }
    } else {
        header.style.display = 'none';
    }

    if (screenId !== 'worksheet-screen') {
        const worksheetContainer = document.getElementById('worksheet-container');
        if(worksheetContainer) worksheetContainer.innerHTML = '';
    }
}

function handleSetupTabSwitch(subject) {
    currentSubject = subject;
    document.querySelectorAll('.subject-tabs .tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.subject-tabs .tab-button[data-subject="${subject}"]`).classList.add('active');

    document.getElementById('math-generator-panel').style.display = subject === 'math' ? 'block' : 'none';
    document.getElementById('english-generator-panel').style.display = subject === 'english' ? 'block' : 'none';

    const generateBtn = document.getElementById('generate-button');
    generateBtn.innerHTML = subject === 'math' 
        ? '<i class="fas fa-magic"></i> สร้างแบบฝึกหัดคณิตศาสตร์'
        : '<i class="fas fa-magic"></i> สร้างแบบฝึกหัดภาษาอังกฤษ';
}

window.showView = function(viewName) {
    let screenId = '';
    if (viewName === 'login') {
        screenId = 'login-screen';
    } else if (viewName === 'register') {
        screenId = 'register-screen';
    } else if (viewName === 'main-app' || viewName === 'setup') {
        screenId = 'setup-screen';
        handleSetupTabSwitch(currentSubject); 
    } else if (viewName === 'worksheet') {
        screenId = 'worksheet-screen';
    } else if (viewName === 'profile') {
        screenId = 'profile-screen';
    } else {
        return;
    }
    
    showScreen(screenId);
};


// ------------------ 5. Event Listeners & Tab Logic ------------------

document.addEventListener('DOMContentLoaded', () => {
    // Auth Toggles
    document.getElementById('show-register').addEventListener('click', (e) => { e.preventDefault(); window.showView('register'); });
    document.getElementById('show-login').addEventListener('click', (e) => { e.preventDefault(); window.showView('login'); });

    // Auth Buttons
    document.getElementById('login-button').addEventListener('click', (e) => {
        e.preventDefault();
        const user = document.getElementById('login-username').value.trim();
        const pass = document.getElementById('login-password').value;
        
        if (users[user] && users[user].password === pass) {
            loggedInUser = user;
            localStorage.setItem('current_user', user);
            showMessage('success', 'เข้าสู่ระบบสำเร็จ', `ยินดีต้อนรับ ${user}`);
            
            window.showView('setup');
            const homeLink = document.querySelector('.nav-home');
            if(homeLink) {
                homeLink.click(); 
            }
        } else {
            showMessage('error', 'เข้าสู่ระบบไม่สำเร็จ', 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        }
    });

    document.getElementById('register-button').addEventListener('click', (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value.trim();
        const password = document.getElementById('reg-password').value;
        const email = document.getElementById('reg-email').value;

        if (!username || !password || !email) {
             showMessage('error', 'ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลให้ครบถ้วน');
             return;
        }

        if (users[username]) {
            showMessage('error', 'ชื่อผู้ใช้ซ้ำ', 'ชื่อผู้ใช้นี้มีคนใช้แล้ว กรุณาเลือกชื่อใหม่');
            return;
        }

        users[username] = { password: password, email: email };
        localStorage.setItem('math_factory_users', JSON.stringify(users));
        showMessage('success', 'ลงทะเบียนสำเร็จ!', 'ตอนนี้คุณสามารถเข้าสู่ระบบได้แล้ว');
        window.showView('login');
    });

    // Logout Button
    document.getElementById('logout-button').addEventListener('click', handleLogout);

    // Setup Screen Tabs
    document.querySelectorAll('.subject-tabs .tab-button').forEach(btn => {
        btn.addEventListener('click', () => handleSetupTabSwitch(btn.getAttribute('data-subject')));
    });

    // Generate Button
    document.getElementById('generate-button').addEventListener('click', handleGenerateClick);

    // Worksheet Buttons
    document.getElementById('back-to-setup').addEventListener('click', () => window.showView('setup'));
    document.getElementById('print-button').addEventListener('click', () => window.print());


    // CORE NAVIGATION LOGIC FOR TAB BAR
    navElements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const targetScreen = link.getAttribute('data-screen'); 
            const targetTab = link.getAttribute('data-tab');     

            if (targetScreen) {
                window.showView(targetScreen); 
            }

            navElements.navLinks.forEach(l => l.classList.remove('active-nav'));
            link.classList.add('active-nav');


            if (targetScreen === 'setup') {
                const tabToClick = targetTab || 'math'; 
                const tabButton = document.querySelector(`.tab-button[data-subject="${tabToClick}"]`);
                if (tabButton) {
                    tabButton.click();
                }
            }
        });
    });

    function handleGenerateClick() {
        if (currentSubject === 'math') {
            createMathWorksheet();
        } else if (currentSubject === 'english') {
            createEnglishWorksheet();
        }
        window.showView('worksheet');
    }

    // Initial View setup
    preLoadTestUser();
    checkLoginStatus(); 
});