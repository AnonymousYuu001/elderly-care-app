
let currentTranscript = '';
let currentPhone = '';
let currentUser = '';

// ✨ เปลี่ยนมาเช็กจาก localStorage แทน เพื่อให้รีโหลดแล้วไม่หลุดออกจากระบบ
document.addEventListener('DOMContentLoaded', () => {
  const savedPhone = localStorage.getItem('currentLoggedInPhone');
  if (savedPhone) {
    currentPhone = savedPhone;
    showMainApp();
  }
});

function handleAuth() {
  const phoneInput = document.getElementById('phoneInput');
  const passwordInput = document.getElementById('passwordInput');

  const phone = phoneInput.value.trim();
  const password = passwordInput.value.trim();

  if (phone === '' || password === '') {
    alert('กรุณากรอกเบอร์โทรศัพท์และรหัสผ่านค่ะ');
    return;
  }

  let users = JSON.parse(localStorage.getItem('appUsersByPhone') || '{}');

  if (users[phone]) {
    if (users[phone].password !== password) {
      alert('❌ รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้งค่ะ');
      passwordInput.value = '';
      return;
    }
  } else {
    let defaultName = prompt(`ไม่พบเบอร์ "${phone}" ในระบบ\nกรุณาตั้งชื่อเล่นสำหรับผู้ใช้งานใหม่:`, 'ผู้ใช้งานทั่วไป');
    if (!defaultName) return;

    users[phone] = {
      password: password,
      name: defaultName.trim()
    };
    localStorage.setItem('appUsersByPhone', JSON.stringify(users));
    alert(`✨ ลงทะเบียนสำเร็จ! ยินดีต้อนรับคุณ ${defaultName}`);
  }

  currentPhone = phone;

  // ✨ บันทึกสถานะการเข้าสู่ระบบไว้ถาวรในเครื่อง (รีโหลดไม่หายจนกว่าจะกดออกจากระบบ)
  localStorage.setItem('currentLoggedInPhone', currentPhone);

  phoneInput.value = '';
  passwordInput.value = '';

  showMainApp();
}

function handleLogout() {
  if (confirm('ต้องการออกจากระบบใช่ไหมคะ?')) {
    // ✨ ลบสถานะการล็อกอินเฉพาะตอนกดออกจากระบบเท่านั้น
    localStorage.removeItem('currentLoggedInPhone');
    currentPhone = '';
    document.getElementById('mainApp').classList.add('d-none');
    document.getElementById('loginScreen').classList.remove('d-none');
  }
}

// ฟังก์ชันจำลองการกู้รหัสผ่านผ่าน SMS
function forgotPassword() {
  const phoneInput = document.getElementById('phoneInput');
  const phone = phoneInput.value.trim();

  if (phone === '') {
    alert('กรุณากรอกเบอร์โทรศัพท์มือถือของคุณในช่องด้านบนก่อนกด "ลืมรหัสผ่าน" ค่ะ');
    phoneInput.focus();
    return;
  }

  let users = JSON.parse(localStorage.getItem('appUsersByPhone') || '{}');
  if (!users[phone]) {
    alert('❌ ไม่พบเบอร์โทรศัพท์นี้ในระบบ กรุณาตรวจสอบเบอร์อีกครั้ง');
    return;
  }

  // จำลองกระบวนการส่ง SMS OTP และรีเซ็ตรหัส
  alert(`📩 ระบบได้ส่งรหัสยืนยัน (OTP) ไปยังเบอร์ ${phone} แล้ว (จำลอง: ส่งสำเร็จ)`);
  let newPass = prompt('กรุณากรอกรหัสผ่านใหม่ที่คุณต้องการเปลี่ยน:');
  
  if (newPass && newPass.trim() !== '') {
    users[phone].password = newPass.trim();
    localStorage.setItem('appUsersByPhone', JSON.stringify(users));
    alert('🔒 เปลี่ยนรหัสผ่านใหม่เรียบร้อยแล้ว! สามารถใช้รหัสใหม่เข้าสู่ระบบได้เลยค่ะ');
  }
}

// ฟังก์ชันเปลี่ยนชื่อผู้ใช้งานภายหลัง
function openRenameModal() {
  let users = JSON.parse(localStorage.getItem('appUsersByPhone') || '{}');
  let currentName = users[currentPhone] ? users[currentPhone].name : '';

  let newName = prompt('ต้องการเปลี่ยนชื่อผู้ใช้งานเป็น:', currentName);
  if (newName !== null && newName.trim() !== '') {
    users[currentPhone].name = newName.trim();
    localStorage.setItem('appUsersByPhone', JSON.stringify(users));
    
    // อัปเดตแสดงผลทันที
    document.getElementById('displayUsername').innerText = `👤 ${users[currentPhone].name}`;
    alert('✨ เปลี่ยนชื่อเรียบร้อยแล้วค่ะ!');
  }
}


// สลับหน้าจอมาที่หน้าหลัก
function showMainApp() {
  // ซ่อนหน้าล็อกอิน แสดงหน้าหลัก
  document.getElementById('loginScreen').classList.add('d-none');
  document.getElementById('mainApp').classList.remove('d-none');

  // แสดงเบอร์โทรที่มุมจอ
  const displayPhoneEl = document.getElementById('displayPhone');
  if (displayPhoneEl) {
    displayPhoneEl.innerText = `เบอร์โทร: ${currentPhone}`;
  }

  // ✨ สำคัญมาก: ต้องเรียกฟังก์ชันโหลดข้อมูลทั้งหมดของเบอร์นี้ขึ้นมาแสดงทันที
  loadSavedContacts();
  loadSavedNotes();
  loadHomeAddress();
  loadInsuranceInfo();
  loadTasks(); // (ถ้ามีฟังก์ชันโหลดสิ่งที่ต้องทำ)
}

// ================= ส่วนจัดการรายชื่อติดต่อ (ผูกกับ User) =================



function toggleContactForm() {
  const form = document.getElementById('contactForm');
  form.classList.toggle('d-none');
  if (!form.classList.contains('d-none')) {
    document.getElementById('contactName').focus();
  }
}

function addContact() {
  console.log("=== เริ่มกดปุ่มบันทึกเบอร์ ===");
  console.log("currentPhone ตอนนี้คือ:", currentPhone);

  if (!currentPhone) {
    alert('❌ ผิดพลาด: ไม่พบเบอร์โทร (currentPhone เป็นค่าว่าง)');
    return;
  }

  const nameInput = document.getElementById('contactName');
  const phoneInput = document.getElementById('contactPhone');
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  console.log("ชื่อที่กรอก:", name, "| เบอร์ที่กรอก:", phone);

  if (name === '' || phone === '') {
    alert('กรุณากรอกทั้งชื่อและเบอร์โทรศัพท์ค่ะ');
    return;
  }

  const contact = { id: Date.now(), name, phone };
  const key = `customContacts_${currentPhone}`;
  console.log("กำลังบันทึกลง Key:", key);

  // ดึงข้อมูลเดิม
  let contacts = JSON.parse(localStorage.getItem(key) || '[]');
  contacts.push(contact);
  
  // บันทึกลง localStorage
  localStorage.setItem(key, JSON.stringify(contacts));
  console.log("บันทึกสำเร็จ! ข้อมูลปัจจุบันใน localStorage:", contacts);

  // สั่งโหลดหน้าจอใหม่
  loadSavedContacts();

  // เคลียร์ฟอร์ม
  nameInput.value = '';
  phoneInput.value = '';
  
  const form = document.getElementById('contactForm');
  if (form) {
    form.classList.add('d-none');
  }
  console.log("=== สิ้นสุดการทำงาน addContact ===");
}

function loadSavedContacts() {
  const contactList = document.getElementById('contactList');
  contactList.innerHTML = '';

  const key = `customContacts_${currentPhone}`;
  let contacts = JSON.parse(localStorage.getItem(key) || '[]');



  // วาดรายชื่อทั้งหมดขึ้นจอ
  contacts.forEach(contact => {
    const wrapper = document.createElement('div');
    wrapper.className = 'd-flex gap-2 align-items-stretch mb-2';
    wrapper.id = `contact-${contact.id}`;

    const cleanPhone = contact.phone.replace(/[^0-9+*#]/g, '');

    wrapper.innerHTML = `
      <a href="tel:${cleanPhone}" class="btn btn-outline-primary btn-lg fs-3 text-start flex-grow-1">
        📞 ${contact.name} (${contact.phone})
      </a>
      <button class="btn btn-outline-danger btn-lg fs-4 px-3" onclick="deleteContact(${contact.id})" title="ลบรายชื่อ">
        🗑️
      </button>
    `;
    contactList.appendChild(wrapper);
  });
}

function deleteContact(id) {
  if (!confirm('ต้องการลบรายชื่อติดต่อนี้ใช่ไหมคะ?')) return;
  
  const key = `customContacts_${currentPhone}`;
  let contacts = JSON.parse(localStorage.getItem(key) || '[]');
  contacts = contacts.filter(c => c.id !== id);
  localStorage.setItem(key, JSON.stringify(contacts));

  // โหลดหน้าจอใหม่ทันทีหลังลบ
  loadSavedContacts();
}

// ================= ส่วนจัดการสิ่งที่ต้องทำ (ผูกกับ User) =================

function addTask(customText = null) {
  if (!currentPhone) {
    alert('กรุณาเข้าสู่ระบบก่อนบันทึกข้อมูลค่ะ');
    return;
  }

  const input = document.getElementById('taskInput');
  const taskText = customText !== null ? customText : (input ? input.value.trim() : '');

  if (taskText === '') {
    alert('กรุณากรอกสิ่งที่ต้องทำค่ะ');
    return;
  }

  const task = { id: Date.now(), text: taskText, completed: false };
  
  // บันทึกลงคีย์ที่ผูกกับเบอร์โทรปัจจุบัน
  const key = `tasks_${currentPhone}`;
  const tasks = JSON.parse(localStorage.getItem(key) || '[]');
  tasks.push(task);
  localStorage.setItem(key, JSON.stringify(tasks));

  loadTasks(); // โหลดรายการขึ้นจอทันที
  if (customText === null && input) {
    input.value = '';
  }
}

function loadTasks() {
  const taskList = document.getElementById('taskList');
  if (!taskList) return;
  taskList.innerHTML = '';

  const key = `tasks_${currentPhone}`;
  const tasks = JSON.parse(localStorage.getItem(key) || '[]');

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex justify-content-between align-items-center gap-2 mb-2';
    li.id = `task-${task.id}`;

    const textStyle = task.completed ? 'text-decoration-line-through text-muted' : 'text-dark fw-bold';

    li.innerHTML = `
      <div class="form-check flex-grow-1 text-break" onclick="toggleTaskComplete(${task.id})" style="cursor: pointer;">
        <input class="form-check-input fs-4 me-2" type="checkbox" ${task.completed ? 'checked' : ''}>
        <label class="form-check-label fs-4 ${textStyle}" style="cursor: pointer;">
          ${task.text}
        </label>
      </div>
      <button class="btn btn-outline-danger btn-lg fs-5 px-3" onclick="deleteTask(${task.id})">🗑️</button>
    `;
    taskList.appendChild(li);
  });
}

function toggleTaskComplete(id) {
  const key = `tasks_${currentPhone}`;
  const tasks = JSON.parse(localStorage.getItem(key) || '[]');
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    localStorage.setItem(key, JSON.stringify(tasks));
    loadTasks();
  }
}

function deleteTask(id) {
  if (!confirm('ต้องการลบรายการนี้ใช่ไหมคะ?')) return;
  const key = `tasks_${currentPhone}`;
  let tasks = JSON.parse(localStorage.getItem(key) || '[]');
  tasks = tasks.filter(t => t.id !== id);
  localStorage.setItem(key, JSON.stringify(tasks));
  loadTasks();
}
// ================= ส่วนถอดเสียง & บันทึกข้อความ (ผูกกับ User) =================


// ================= ส่วนถอดเสียง & Arduino LED =================

let recognition = null;
let silenceTimer = null;
let arduinoPort = null;
let arduinoWriter = null;
let arduinoConnecting = false;

// เชื่อมต่อ Arduino อัตโนมัติเมื่อกดปุ่มพูด

async function connectArduinoForVoice() {
  if (!('serial' in navigator)) {
    alert('กรุณาใช้ Chrome หรือ Edge บนคอมพิวเตอร์');
    return false;
  }

  if (arduinoWriter) return true;

  try {
    // ขอเลือกพอร์ต Arduino
    const portPromise = navigator.serial.requestPort();

    arduinoPort = await portPromise;

    // เปิด Serial
    await arduinoPort.open({ baudRate: 9600 });

    console.log("เปิดพอร์ต Arduino แล้ว");

    // รอให้ Arduino รีเซ็ตและเริ่มทำงานให้เสร็จก่อน
    await new Promise(resolve => setTimeout(resolve, 2000));

    arduinoWriter = arduinoPort.writable.getWriter();

    console.log("Arduino พร้อมรับคำสั่งแล้ว");

    await sendArduinoCommand('0');

    return true;

  } catch (error) {
    console.error('Arduino connection error:', error);

    arduinoWriter = null;
    arduinoPort = null;

    return false;
  }
}


// ส่งคำสั่งไปยัง Arduino
async function sendArduinoCommand(command) {
  if (!arduinoWriter) return;

  try {
    await arduinoWriter.write(
      new TextEncoder().encode(command)
    );
  } catch (error) {
    console.warn('ส่งคำสั่งไม่สำเร็จ:', error);

    try {
      arduinoWriter.releaseLock();
    } catch (_) {}

    arduinoWriter = null;
    arduinoPort = null;
  }
}

// ตรวจจับเมื่อถอดสาย USB
if ('serial' in navigator) {
  navigator.serial.addEventListener('disconnect', () => {
    try {
      if (arduinoWriter) arduinoWriter.releaseLock();
    } catch (_) {}

    arduinoWriter = null;
    arduinoPort = null;
  });
}

// ================= ระบบบันทึกเสียง =================
async function sendArduinoCommand(command) {
  if (!arduinoWriter) {
    console.log("Arduino ยังไม่ได้เชื่อมต่อ");
    return;
  }

  try {
    console.log("ส่งคำสั่งไป Arduino:", command);

    await arduinoWriter.write(
      new TextEncoder().encode(command)
    );

  } catch (error) {
    console.error("Arduino write error:", error);
  }
}

async function startVoice() {
  const btn = document.getElementById('voiceBtn');
  const resultDiv = document.getElementById('voiceResult');
  const actionsDiv = document.getElementById('voiceActions');

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert('เบราว์เซอร์นี้ไม่รองรับการถอดเสียง แนะนำให้ใช้ Chrome ค่ะ');
    return;
  }

  // เชื่อมต่อ Arduino ตอนกดปุ่มพูด
  await connectArduinoForVoice();

  recognition = new SpeechRecognition();

  recognition.lang = 'th-TH';
  recognition.interimResults = true;
  recognition.continuous = true;

  currentTranscript = '';

  resultDiv.innerText = 'กำลังฟัง...';

  btn.innerText =
    '🎙️ กำลังฟัง... พูดได้เลยค่ะ (รอเงียบ 5 วิจะหยุดอัตโนมัติ)';

  btn.classList.replace('btn-warning', 'btn-danger');

  actionsDiv.classList.add('d-none');

  let finalTranscript = '';

  // เริ่มฟังเสียง -> ไฟ LED ติด
  recognition.onstart = async function() {
    console.log("Speech started");
    await sendArduinoCommand('1');
  };

  // แสดงข้อความที่พูด
  recognition.onresult = function(event) {
    let interimTranscript = '';

    for (
      let i = event.resultIndex;
      i < event.results.length;
      i++
    ) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    resultDiv.innerText =
      finalTranscript + interimTranscript;

    currentTranscript =
      finalTranscript || interimTranscript;

    // รีเซ็ตเวลาความเงียบ
    clearTimeout(silenceTimer);

    silenceTimer = setTimeout(() => {
      if (recognition) {
        recognition.stop();
      }
    }, 5000);
  };

  // หยุดฟังเสียง -> ไฟ LED ดับ
// หยุดฟังเสียง -> ไฟ LED ดับ
  recognition.onend = async function() {
    console.log("Speech ended");

    await sendArduinoCommand('0');

    clearTimeout(silenceTimer);

    btn.innerText = '🎙️ กดเพื่อพูดอีกครั้ง';

    btn.classList.replace('btn-danger', 'btn-warning');

    if (currentTranscript.trim() !== '') {
      actionsDiv.classList.remove('d-none');
    }
  };

  // กรณีเกิดข้อผิดพลาด -> ไฟ LED ดับ
  recognition.onerror = function() {
    sendArduinoCommand('0');

    clearTimeout(silenceTimer);

    resultDiv.innerText =
      'ไม่ได้ยินเสียง หรือเกิดข้อผิดพลาด ลองใหม่อีกครั้งค่ะ';

    btn.innerText = '🎙️ กดเพื่อพูด';

    btn.classList.replace('btn-danger', 'btn-warning');
  };

  try {
    recognition.start();
  } catch (error) {
    sendArduinoCommand('0');

    console.error(error);

    btn.innerText = '🎙️ กดเพื่อพูด';

    btn.classList.replace('btn-danger', 'btn-warning');
  }
}

function sendVoiceToTask() {

  // ดึงข้อความที่ได้จากการถอดเสียง
  const taskText = (currentTranscript || '').trim();

  // ตรวจสอบว่ามีข้อความเสียงหรือไม่
  if (!taskText) {
    alert('ไม่มีข้อความเสียงสำหรับเพิ่มในรายการสิ่งที่ต้องทำค่ะ');
    return;
  }

  // ตรวจสอบว่าผู้ใช้เข้าสู่ระบบแล้วหรือยัง
  if (!currentPhone) {
    alert('กรุณาเข้าสู่ระบบก่อนเพิ่มรายการค่ะ');
    return;
  }

  // เรียกใช้ฟังก์ชันเพิ่ม Task ที่มีอยู่แล้ว
  addTask(taskText);

  // แสดงข้อความเมื่อเพิ่มรายการสำเร็จ
  const resultDiv = document.getElementById('voiceResult');
  const actionsDiv = document.getElementById('voiceActions');

  if (resultDiv) {
    resultDiv.innerText = 'เพิ่มข้อความลงในสิ่งที่ต้องทำเรียบร้อยแล้วค่ะ';
  }

  // ซ่อนปุ่มจัดการข้อความเสียง
  if (actionsDiv) {
    actionsDiv.classList.add('d-none');
  }

  // ล้างข้อความเสียงเดิม
  currentTranscript = '';
}

function saveVoiceNote() {
  if (!currentTranscript || currentTranscript.trim() === '') {
    alert('ไม่มีข้อความเสียงสำหรับบันทึกค่ะ');
    return;
  }
  if (!currentPhone) {
    alert('กรุณาเข้าสู่ระบบก่อนบันทึกข้อมูลค่ะ');
    return;
  }

  const now = new Date();
  const timeString = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  const dateString = now.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });

  const note = {
    id: Date.now(),
    text: currentTranscript.trim(),
    timestamp: `${dateString} เวลา ${timeString} น.`
  };

  // บันทึกลงคีย์ที่ผูกกับเบอร์โทรปัจจุบัน
  const key = `voiceNotes_${currentPhone}`;
  const notes = JSON.parse(localStorage.getItem(key) || '[]');
  notes.unshift(note);
  localStorage.setItem(key, JSON.stringify(notes));

  loadSavedNotes(); // โหลดรายการขึ้นจอทันที
  if (typeof resetVoiceBox === 'function') {
    resetVoiceBox();
  }
}

function loadSavedNotes() {
  const section = document.getElementById('savedNotesSection');
  const list = document.getElementById('voiceNotesList');
  if (!list) return;
  list.innerHTML = '';

  const key = `voiceNotes_${currentPhone}`;
  const notes = JSON.parse(localStorage.getItem(key) || '[]');

  if (notes.length > 0) {
    if (section) section.classList.remove('d-none');
    notes.forEach(note => {
      const li = document.createElement('li');
      li.className = 'list-group-item d-flex justify-content-between align-items-start gap-2 mb-2';
      li.id = `note-${note.id}`;
      li.innerHTML = `
        <div class="text-break">
          <div class="fw-bold text-dark fs-4">${note.text}</div>
          <small class="text-muted fs-6">🕒 ${note.timestamp}</small>
        </div>
        <button class="btn btn-sm btn-outline-danger fs-5" onclick="deleteVoiceNote(${note.id})">❌</button>
      `;
      list.appendChild(li);
    });
  } else {
    if (section) section.classList.add('d-none');
  }
}

function deleteVoiceNote(id) {
  if (!confirm('ต้องการลบบันทึกเสียงนี้ใช่ไหมคะ?')) return;
  const key = `voiceNotes_${currentPhone}`;
  let notes = JSON.parse(localStorage.getItem(key) || '[]');
  notes = notes.filter(n => n.id !== id);
  localStorage.setItem(key, JSON.stringify(notes));
  loadSavedNotes();
}
// ================= ส่วนจัดการข้อมูลสิทธิการรักษา (ผูกกับ User) =================

function toggleInsuranceForm() {
  const form = document.getElementById('insuranceForm');
  const display = document.getElementById('insuranceDisplay');
  
  if (form.classList.contains('d-none')) {
    // ดึงค่าปัจจุบันมาใส่ในช่องกรอก
    document.getElementById('inputRight').value = document.getElementById('dispRight').innerText;
    document.getElementById('inputHospital').value = document.getElementById('dispHospital').innerText;
    document.getElementById('inputIdCard').value = document.getElementById('dispIdCard').innerText;
    
    form.classList.remove('d-none');
    display.classList.add('d-none');
  } else {
    form.classList.add('d-none');
    display.classList.remove('d-none');
  }
}

function saveInsuranceInfo() {
  const right = document.getElementById('inputRight').value.trim() || '-';
  const hospital = document.getElementById('inputHospital').value.trim() || '-';
  const idCard = document.getElementById('inputIdCard').value.trim() || '-';

  const info = { right, hospital, idCard };
  localStorage.setItem(`insurance_${currentPhone}`, JSON.stringify(info));

  loadInsuranceInfo();
  toggleInsuranceForm();
}

function loadInsuranceInfo() {
  const saved = localStorage.getItem(`insurance_${currentPhone}`);
  if (saved) {
    const info = JSON.parse(saved);
    document.getElementById('dispRight').innerText = info.right;
    document.getElementById('dispHospital').innerText = info.hospital;
    document.getElementById('dispIdCard').innerText = info.idCard;
  } else {
    document.getElementById('dispRight').innerText = 'บัตรทอง (สปสช.)';
    document.getElementById('dispHospital').innerText = 'ยังไม่ได้ระบุ (กดแก้ไขเพื่อเพิ่ม)';
    document.getElementById('dispIdCard').innerText = '-';
  }
}

// ================= ส่วนจัดการที่อยู่บ้าน =================
function toggleHomeForm() {
  const form = document.getElementById('homeForm');
  form.classList.toggle('d-none');
  if (!form.classList.contains('d-none')) {
    const saved = JSON.parse(localStorage.getItem(`homeAddress_${currentPhone}`) || '{}');
    document.getElementById('inputHomeName').value = saved.name || '';
    document.getElementById('inputHomeCoords').value = saved.coords || '';
  }
}

function saveHomeAddress() {
  if (!currentPhone) {
    alert('กรุณาเข้าสู่ระบบก่อนบันทึกข้อมูลค่ะ');
    return;
  }

  const name = document.getElementById('inputHomeName').value.trim();
  const coords = document.getElementById('inputHomeCoords').value.trim();

  if (name === '' || coords === '') {
    alert('กรุณากรอกทั้งชื่อสถานที่และพิกัด/ลิงก์แผนที่ค่ะ');
    return;
  }

  const homeData = { name, coords };
  // ✨ ผูกคีย์กับเบอร์โทรปัจจุบัน
  localStorage.setItem(`homeAddress_${currentPhone}`, JSON.stringify(homeData));

  loadHomeAddress();
  toggleHomeForm();
  alert('🏠 บันทึกที่อยู่บ้านเรียบร้อยแล้วค่ะ!');
}

function loadHomeAddress() {
  const saved = localStorage.getItem(`homeAddress_${currentPhone}`);
  const btnHome = document.getElementById('btnNavigateHome');
  const spanText = document.getElementById('dispHomeText');

  if (saved) {
    const home = JSON.parse(saved);
    spanText.innerText = `นำทางกลับบ้าน: ${home.name}`;
    
    let mapUrl = home.coords;
    if (!mapUrl.startsWith('http')) {
      mapUrl = `https://maps.google.com/?q=${encodeURIComponent(home.coords)}`;
    }
    btnHome.href = mapUrl;
  } else {
    spanText.innerText = 'นำทางกลับบ้าน (ยังไม่ได้ตั้งค่า กดปุ่ม "ตั้งค่าบ้าน" ด้านบน)';
    btnHome.href = 'https://maps.google.com/?q=13.7563,100.5018';
  }
}