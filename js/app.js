let startTime, endTime, timerInterval;
let elapsedTime = 0;
let isRunning = false;
let sessionStartTime = null;

// อัปเดตนาฬิกา Real-time Header
setInterval(() => {
    const now = new Date();
    document.getElementById('realtime-clock').innerText = now.toLocaleString('th-TH');
}, 1000);

function startTimer() {
    if (!isRunning) {
        isRunning = true;
        startTime = Date.now() - elapsedTime;
        if (!sessionStartTime) sessionStartTime = new Date().toLocaleTimeString('th-TH');
        
        timerInterval = setInterval(updateDisplay, 10);
        
        // UI Updates
        document.getElementById('startBtn').disabled = true;
        document.getElementById('startBtn').classList.add('opacity-50');
        document.getElementById('stopBtn').disabled = false;
        document.getElementById('stopBtn').classList.remove('opacity-50');
        document.getElementById('saveBtn').disabled = true;
        document.getElementById('saveBtn').classList.add('opacity-50');
        
        updateStatus('Working', 'bg-green-500 text-white');
    }
}

function stopTimer() {
    if (isRunning) {
        isRunning = false;
        clearInterval(timerInterval);
        
        // UI Updates
        document.getElementById('startBtn').disabled = false;
        document.getElementById('startBtn').classList.remove('opacity-50');
        document.getElementById('stopBtn').disabled = true;
        document.getElementById('stopBtn').classList.add('opacity-50');
        document.getElementById('saveBtn').disabled = false;
        document.getElementById('saveBtn').classList.remove('opacity-50');
        
        updateStatus('Paused', 'bg-yellow-500 text-white');
    }
}

function resetTimer() {
    stopTimer();
    elapsedTime = 0;
    sessionStartTime = null;
    document.getElementById('display').innerText = "00:00:00";
    updateStatus('IDLE', 'bg-slate-200 text-slate-500');
}

function updateDisplay() {
    elapsedTime = Date.now() - startTime;
    let h = Math.floor(elapsedTime / 3600000);
    let m = Math.floor((elapsedTime % 3600000) / 60000);
    let s = Math.floor((elapsedTime % 60000) / 1000);
    
    document.getElementById('display').innerText = 
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updateStatus(text, classes) {
    const el = document.getElementById('status-indicator');
    el.innerText = text;
    el.className = `absolute top-4 right-4 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${classes}`;
}

async function saveData() {
    const empId = document.getElementById('empId').value;
    const empName = document.getElementById('empName').value;
    const dept = document.getElementById('dept').value;
    const station = document.getElementById('station').value;

    if (!empId || !empName) {
        Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสและชื่อพนักงาน', 'warning');
        return;
    }

    const duration = document.getElementById('display').innerText;
    const endTimeStr = new Date().toLocaleTimeString('th-TH');

    const payload = {
        empId, empName, dept, station,
        startTime: sessionStartTime,
        endTime: endTimeStr,
        duration,
        remark: ""
    };

    Swal.fire({
        title: 'กำลังบันทึกข้อมูล...',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    try {
        // แทนที่ URL_APP_SCRIPT_HERE ด้วย URL ที่ได้จากการ Deploy
        // const response = await fetch('YOUR_SCRIPT_URL', {
        //     method: 'POST',
        //     body: JSON.stringify(payload)
        // });

        // จำลองการบันทึกสำเร็จ (เนื่องจากไม่มี URL จริง)
        setTimeout(() => {
            addToHistory(payload);
            Swal.fire({
                icon: 'success',
                title: 'บันทึกสำเร็จ!',
                text: 'ข้อมูลถูกส่งไปยัง Google Sheet แล้ว',
                timer: 2000,
                showConfirmButton: false
            });
            resetTimer();
            updateDashboard();
        }, 1000);

    } catch (error) {
        Swal.fire('ผิดพลาด', 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้', 'error');
    }
}

function addToHistory(data) {
    const tbody = document.getElementById('history-body');
    const row = `
        <tr class="hover:bg-slate-50 transition-colors">
            <td class="p-4 font-medium text-slate-400">${data.startTime}</td>
            <td class="p-4">${data.empName} <span class="text-xs block text-slate-400">${data.empId}</span></td>
            <td class="p-4">${data.station}</td>
            <td class="p-4 font-mono font-bold text-[#1E3A8A]">${data.duration}</td>
            <td class="p-4"><span class="px-2 py-1 bg-green-100 text-green-600 rounded-md text-xs font-semibold">SUCCESS</span></td>
        </tr>
    `;
    tbody.insertAdjacentHTML('afterbegin', row);
}

function updateDashboard() {
    const count = document.getElementById('history-body').children.length;
    document.getElementById('count-today').innerText = count;
    // โค้ดส่วนนี้สามารถขยายเพิ่มเพื่อคำนวณ Avg Time หรือดึงค่าจริงได้
}
