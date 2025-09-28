let ws;

// ----- Splash Screen -----
window.onload = () => {
    setTimeout(() => {
        document.getElementById('splash-screen').classList.add('hidden');
        document.getElementById('home-page').classList.remove('hidden');
        connectBridge();
    }, 2000); // 2 seconds splash screen
};

// ----- WebSocket Bridge for HC-06 -----
function connectBridge() {
    ws = new WebSocket("ws://localhost:8765");
    ws.onopen = () => {
        document.getElementById("status").innerText = "Bridge connected!";
    };
    ws.onmessage = (event) => {
        document.getElementById("status").innerText = `Arduino: ${event.data}`;
    };
    ws.onerror = (err) => {
        console.error(err);
        alert("WebSocket error. Make sure the Python bridge is running.");
    };
}

// ----- Send command to Arduino -----
function sendCommand(command) {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
        alert("Bridge not connected!");
        return;
    }
    ws.send(command);
    document.getElementById("status").innerText = `Sent: ${command}`;
}

// ----- Voice Command -----
function voiceCommand() {
    const language = document.getElementById("language").value;
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = language;
    recognition.start();

    recognition.onresult = function(event) {
        const command = event.results[0][0].transcript.toUpperCase();
        document.getElementById("status").innerText = `Voice Command: ${command}`;
        sendCommand(command);
    }

    recognition.onerror = function(event) {
        console.error(event.error);
        alert("Voice recognition error: " + event.error);
    }
}

// ----- Menu Functions -----
function showComponents() {
    document.getElementById('components').classList.remove('hidden');
}

function showBluetooth() {
    document.getElementById('bluetooth').classList.remove('hidden');
    listBluetoothDevices();
}

function toggleSettings() {
    document.getElementById('settings').classList.toggle('hidden');
}

function closeMenu(menuId) {
    document.getElementById(menuId).classList.add('hidden');
}

// ----- Simulated Bluetooth Device List -----
function listBluetoothDevices() {
    const devices = ['HC-06', 'HC-05', 'ESP32 BLE', 'Other Device'];
    const btList = document.getElementById('bt-list');
    btList.innerHTML = '';
    devices.forEach(d => {
        const li = document.createElement('li');
        li.textContent = d;
        li.onclick = () => sendCommand(`CONNECT_${d}`);
        btList.appendChild(li);
    });
}