const API_BASE = "http://localhost:3001/api"
const resultDiv = document.getElementById("result") as HTMLDivElement

alert("Hello from Webanvil frontend!")

function showResult(message: string, isError: boolean = false): void {
    resultDiv.innerHTML = message
    resultDiv.style.borderLeftColor = isError ? "#dc3545" : "#007bff"
    resultDiv.style.background = isError ? "#f8d7da" : "#f8f9fa"
}

async function fetchMessage(): Promise<void> {
    try {
        showResult("Fetching message...")
        const response = await fetch(`${API_BASE}/message`)
        const data = await response.json()
        showResult(`<strong>Message:</strong> ${data.message}`)
    } catch (error) {
        showResult(`Error: ${(error as Error).message}`, true)
    }
}

async function checkHealth(): Promise<void> {
    try {
        showResult("Checking health...")
        const response = await fetch("http://localhost:3001/health")
        const data = await response.json()
        showResult(`<strong>Health Status:</strong> ${data.status}<br>
                   <strong>Timestamp:</strong> ${data.timestamp}`)
    } catch (error) {
        showResult(`Error: ${(error as Error).message}`, true)
    }
}

async function sendData(): Promise<void> {
    try {
        const nameInput = document.getElementById("nameInput") as HTMLInputElement
        const name = nameInput.value.trim()
        showResult("Sending data...")

        const response = await fetch(`${API_BASE}/data`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: name || "" })
        })

        const data = await response.json()
        showResult(`<strong>Response:</strong> ${data.message}<br>
                   <strong>Received:</strong> ${data.received}`)
    } catch (error) {
        showResult(`Error: ${(error as Error).message}`, true)
    }
}

// Make functions available globally for HTML onclick
(window as any).fetchMessage = fetchMessage;
(window as any).checkHealth = checkHealth;
(window as any).sendData = sendData
