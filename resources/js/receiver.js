import "./echo";
import { createMeasurementTimer } from "./measurement-timer";
import { roomId, sendSignal } from "./video-signals";

const streamDisplay = document.getElementById("streamDisplay");
const receiverStatus = document.getElementById("receiverStatus");
const measurementTimerPanel = document.getElementById("measurementTimer");
const receiverId = crypto.getRandomValues(new Uint32Array(4)).join("-");
let activeSession = null;

streamDisplay.addEventListener("playing", () => {
    receiverStatus.textContent = "Video uživo.";
});

function closeSession() {
    activeSession?.measurementTimer.stop();
    activeSession?.peer.close();
    activeSession = null;
    streamDisplay.srcObject = null;
}

function openSession(id) {
    closeSession();

    const peer = new RTCPeerConnection();
    const session = {
        id,
        peer,
        pendingCandidates: [],
        measurementTimer: createMeasurementTimer(measurementTimerPanel),
    };
    activeSession = session;
    receiverStatus.textContent = "Ponuda je primljena. Uspostavljanje video veze…";

    peer.addEventListener("connectionstatechange", () => {
        if (activeSession !== session) return;

        if (peer.connectionState === "failed") {
            session.measurementTimer.stop();
            receiverStatus.textContent = "Ponuda je primljena, ali WebRTC veza nije uspostavljena.";
            console.warn("Receiver WebRTC connection failed", peer.iceConnectionState);
        } else if (peer.connectionState === "connected") {
            session.measurementTimer.start();
            if (streamDisplay.paused) {
                receiverStatus.textContent = "Video veza je uspostavljena. Čekanje na sliku…";
            }
        }
    });

    peer.addEventListener("track", ({ streams }) => {
        if (activeSession === session) {
            streamDisplay.srcObject = streams[0];
        }
    });

    peer.addEventListener("icecandidate", async ({ candidate }) => {
        if (!candidate || activeSession !== session) return;

        try {
            await sendSignal("receiver", id, { receiverId, candidate });
        } catch (error) {
            if (activeSession === session) {
                console.error("Error sending ICE candidate", error);
            }
        }
    });

    return session;
}

const channel = window.Echo.channel(`webrtc.${roomId}`);
channel.subscribed(() => {
    if (!activeSession) {
        receiverStatus.textContent = "Receiver je spreman. Čekanje na pošiljaoca…";
    }
});
channel.error((error) => {
    if (!activeSession) {
        receiverStatus.textContent = "Spajanje na sobu nije uspjelo.";
    }
    console.error("Receiver room subscription failed", error);
});

channel.listen("WebRTCSignal", async (data) => {
    if (data.senderId !== "sender") return;

    const { sessionId, offer, candidate, stop } = data.signal;
    if (stop) {
        if (activeSession?.id === sessionId) {
            closeSession();
            receiverStatus.textContent = "Prijenos je prekinut. Čekanje na pošiljaoca…";
        }
        return;
    }

    if (offer && activeSession && activeSession.id === sessionId) return;

    const session = offer ? openSession(sessionId) : activeSession;
    if (!session || session.id !== sessionId) return;

    const { peer } = session;
    try {
        if (offer) {
            await peer.setRemoteDescription(offer);
            for (const pendingCandidate of session.pendingCandidates.splice(0)) {
                await peer.addIceCandidate(pendingCandidate);
            }

            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);

            if (activeSession === session) {
                await sendSignal("receiver", sessionId, { receiverId, answer });
            }
        }

        if (candidate) {
            if (peer.remoteDescription) {
                await peer.addIceCandidate(candidate);
            } else {
                session.pendingCandidates.push(candidate);
            }
        }
    } catch (error) {
        if (activeSession === session) {
            receiverStatus.textContent = "Dogovor o video vezi nije uspio.";
            console.error("Error processing WebRTC signal", error);
        }
    }
});
