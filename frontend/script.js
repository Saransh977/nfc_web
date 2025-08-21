const backendBase = "http://10.100.9.215:3000";
let sessionId = null;

window.addEventListener("load", () => {
  const urlParams = new URLSearchParams(window.location.search);
  sessionId = urlParams.get("session");
  const filledData = sessionId ? sessionStorage.getItem(`filled-${sessionId}`) : null;

  if (filledData) {
    const data = JSON.parse(filledData);
    document.getElementById("cardNumber").value = data.cardNumber;
    document.getElementById("expiry").value = data.expiry;
  } else if (sessionId) {
    pollResult();
  }
});

async function startNfcFlow() {
  if (!sessionId) {
    const res = await fetch(`${backendBase}/nfc/session`, { method: "POST" });
    const data = await res.json();
    sessionId = data.sessionId;
  }

  const appLink = `intent://nfc?session=${sessionId}#Intent;scheme=myapp;package=com.example.nfcappandroid;end`;
  window.location.href = appLink;

  pollResult();
}

async function pollResult() {
  if (!sessionId) return;

  const interval = setInterval(async () => {
    const res = await fetch(`${backendBase}/nfc/result/${sessionId}`);
    const result = await res.json();

    if (result.status === "ready") {
      clearInterval(interval);

      // Fill form fields
      document.getElementById("cardNumber").value = result.data.cardNumber;
      document.getElementById("expiry").value = result.data.expiry;

      // Save in sessionStorage
      sessionStorage.setItem(`filled-${sessionId}`, JSON.stringify(result.data));

      alert("Card details filled via NFC!");
    }
  }, 2000);
}
