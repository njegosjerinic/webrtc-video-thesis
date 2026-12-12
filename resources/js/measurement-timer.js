const measurementDurationMs = 6 * 60 * 1_000;

function scheduleAlarm(audio, startTime) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = 880;
    tone.connect(volume);
    volume.connect(audio.destination);

    for (const offset of [0, 0.35, 0.7]) {
        const pulseStart = startTime + offset;
        volume.gain.setValueAtTime(0, pulseStart);
        volume.gain.linearRampToValueAtTime(0.2, pulseStart + 0.02);
        volume.gain.linearRampToValueAtTime(0, pulseStart + 0.2);
    }

    tone.start(startTime);
    tone.stop(startTime + 0.9);
}

export function createMeasurementTimer(panel, { audible = false } = {}) {
    const countdown = panel.querySelector("[data-countdown]");
    const status = panel.querySelector("[data-status]");
    let audio;
    let audioReady;
    let deadline;
    let timeout;
    let finished = false;

    if (audible) {
        try {
            audio = new AudioContext();
            audioReady = audio.resume().catch(() => {});
        } catch {
            // The visible countdown also works in browsers without Web Audio.
        }
    }

    countdown.textContent = "06:00";
    status.textContent = "Čekanje na video vezu…";

    function start() {
        if (finished || deadline !== undefined) return;

        deadline = performance.now() + measurementDurationMs;
        status.textContent = "Mjerenje u toku.";

        audioReady?.then(() => {
            if (!finished && audio.state === "running") {
                const secondsUntilAlarm = Math.max(0, deadline - performance.now()) / 1_000;
                scheduleAlarm(audio, audio.currentTime + secondsUntilAlarm);
            }
        });

        function updateCountdown() {
            const remaining = Math.max(0, deadline - performance.now());
            const seconds = Math.ceil(remaining / 1_000);
            const minutesText = String(Math.floor(seconds / 60)).padStart(2, "0");
            const secondsText = String(seconds % 60).padStart(2, "0");
            countdown.textContent = `${minutesText}:${secondsText}`;

            if (remaining === 0) {
                finished = true;
                status.textContent = "Šest minuta je prošlo. Na prijemniku sačuvaj WebRTC zapis i Wireshark snimak.";
                return;
            }

            timeout = setTimeout(updateCountdown, Math.min(1_000, remaining));
        }

        updateCountdown();
    }

    function stop() {
        clearTimeout(timeout);
        if (audio && audio.state !== "closed") {
            audio.close().catch(() => {});
        }
        if (!finished) {
            finished = true;
            status.textContent = "Mjerenje je prekinuto.";
        }
    }

    return { start, stop };
}
