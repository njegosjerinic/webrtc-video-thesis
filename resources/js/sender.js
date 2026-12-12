import "./echo";
import { createMeasurementTimer } from "./measurement-timer";
import { startVideoDiagnostics } from "./video-diagnostics";
import { roomId, sendSignal } from "./video-signals";

const sendButton = document.getElementById("send");
const stopButton = document.getElementById("stop");
const videoElement = document.getElementById("webcam");
const videoError = document.getElementById("videoError");
const diagnosticsPanel = document.getElementById("videoDiagnostics");
const measurementTimerPanel = document.getElementById("measurementTimer");

let activeSession = null;

sendButton.addEventListener("click", startVideo);
stopButton.addEventListener("click", stopVideo);

async function startVideo() {
    const session = {
        id: crypto.randomUUID(),
        peer: new RTCPeerConnection(),
        receiverId: null,
        offerRequest: null,
        localCandidates: [],
        remoteCandidates: [],
        measurementTimer: createMeasurementTimer(measurementTimerPanel, {
            audible: true,
        }),
    };

    activeSession = session;
    sendButton.disabled = true;
    stopButton.disabled = false;
    videoError.textContent = "";
    diagnosticsPanel.hidden = true;

    const { peer } = session;
    peer.addEventListener("connectionstatechange", () => {
        if (activeSession !== session) return;

        if (
            peer.connectionState === "connected" &&
            !session.finishDiagnostics
        ) {
            session.measurementTimer.start();
            session.finishDiagnostics = startVideoDiagnostics(
                peer,
                diagnosticsPanel,
            );
        } else if (peer.connectionState === "failed") {
            session.measurementTimer.stop();
            session.finishDiagnostics?.();
        }
    });

    peer.addEventListener("icecandidate", ({ candidate }) => {
        if (!candidate || activeSession !== session) return;

        if (session.offerRequest) {
            sendCandidate(session, candidate);
        } else {
            session.localCandidates.push(candidate);
        }
    });

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                width: { ideal: 1280 },
                height: { ideal: 720 },
                frameRate: { ideal: 30, max: 30 },
            },
            audio: false,
        });

        if (activeSession !== session) {
            stream.getTracks().forEach((track) => track.stop());
            return;
        }

        videoElement.srcObject = stream;
        stream.getTracks().forEach((track) => peer.addTrack(track, stream));

        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        if (activeSession !== session) return;

        session.offerRequest = sendSignal("sender", session.id, { offer });
        for (const candidate of session.localCandidates.splice(0)) {
            sendCandidate(session, candidate);
        }
        await session.offerRequest;
    } catch (error) {
        if (activeSession !== session) return;

        console.error("Error starting video", error);
        await stopVideo();
        videoError.textContent =
            "Pokretanje videa nije uspjelo. Pokušaj ponovo.";
    }
}

async function sendCandidate(session, candidate) {
    try {
        await session.offerRequest;
        if (activeSession === session) {
            await sendSignal("sender", session.id, { candidate });
        }
    } catch (error) {
        if (activeSession === session) {
            console.error("Error sending ICE candidate", error);
        }
    }
}

async function stopVideo() {
    const session = activeSession;
    if (!session) return;

    activeSession = null;
    stopButton.disabled = true;
    session.measurementTimer.stop();
    session.finishDiagnostics?.();
    videoElement.srcObject?.getTracks().forEach((track) => track.stop());
    videoElement.srcObject = null;
    session.peer.close();

    try {
        if (session.offerRequest) {
            // Finish sending the offer before telling the receiver to close it.
            await session.offerRequest.catch(() => {});
            await sendSignal("sender", session.id, { stop: true });
        }
    } catch (error) {
        console.error("Error sending stop signal", error);
        videoError.textContent =
            "Kamera je ugašena, ali signal za prekid nije poslan.";
    } finally {
        sendButton.disabled = false;
    }
}

window.Echo.channel(`webrtc.${roomId}`).listen("WebRTCSignal", async (data) => {
    const session = activeSession;
    const { answer, candidate, sessionId, receiverId = "legacy" } = data.signal;
    if (data.senderId !== "receiver" || !session || sessionId !== session.id)
        return;
    if (session.receiverId !== null && receiverId !== session.receiverId)
        return;

    const { peer } = session;
    try {
        if (answer && session.receiverId === null) {
            session.receiverId = receiverId;
            try {
                await peer.setRemoteDescription(answer);
            } catch (error) {
                session.receiverId = null;
                throw error;
            }

            for (const pending of session.remoteCandidates.splice(0)) {
                if (pending.receiverId === receiverId) {
                    await peer.addIceCandidate(pending.candidate);
                }
            }
        }

        if (candidate) {
            if (peer.remoteDescription) {
                await peer.addIceCandidate(candidate);
            } else {
                session.remoteCandidates.push({ receiverId, candidate });
            }
        }
    } catch (error) {
        if (activeSession === session) {
            console.error("Error processing WebRTC signal", error);
        }
    }
});
