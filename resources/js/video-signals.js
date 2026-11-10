export const roomId =
    new URLSearchParams(window.location.search).get("room") || "test";

export async function sendSignal(senderId, sessionId, signal) {
    const response = await fetch("/api/signal", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({ roomId, senderId, sessionId, ...signal }),
    });

    if (!response.ok) {
        throw new Error(`WebRTC signal failed (HTTP ${response.status})`);
    }
}
