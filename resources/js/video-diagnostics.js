const durationMs = 30_000;
const sampleIntervalMs = 1_000;
const numberFormat = new Intl.NumberFormat("bs", { maximumFractionDigits: 1 });

function counterDifference(first, last, key) {
    if (!Number.isFinite(first?.[key]) || !Number.isFinite(last?.[key])) {
        return null;
    }

    return last[key] - first[key];
}

function formatMetric(value, unit) {
    return Number.isFinite(value) && value >= 0
        ? `${numberFormat.format(value)} ${unit}`
        : "—";
}

export function startVideoDiagnostics(peer, panel) {
    const progress = panel.querySelector("[data-progress]");
    const results = panel.querySelector("[data-results]");
    const deadline = performance.now() + durationMs;
    let timer;
    let finished = false;
    let firstVideo;
    let lastVideo;
    let firstRemote;
    let lastRemote;

    panel.hidden = false;
    results.hidden = true;
    progress.textContent = "Mjerenje u toku · 0 / 30 s";

    function finish(completed = false) {
        if (finished) return;

        finished = true;
        clearTimeout(timer);

        const seconds = (lastVideo?.timestamp - firstVideo?.timestamp) / 1_000;
        if (!(seconds > 0)) {
            progress.textContent = "Nema dovoljno podataka za izračun prosjeka.";
            return;
        }

        const bytes = counterDifference(firstVideo, lastVideo, "bytesSent");
        const frames = counterDifference(firstVideo, lastVideo, "framesSent");
        const received = counterDifference(firstRemote, lastRemote, "packetsReceived");
        const lost = counterDifference(firstRemote, lastRemote, "packetsLost");
        const totalRtt = counterDifference(firstRemote, lastRemote, "totalRoundTripTime");
        const rttSamples = counterDifference(firstRemote, lastRemote, "roundTripTimeMeasurements");
        const packetCount = received + lost;
        const metrics = {
            bitrate: formatMetric(bytes === null ? null : bytes * 8 / seconds / 1_000, "kb/s"),
            fps: formatMetric(frames === null ? null : frames / seconds, "FPS"),
            loss: formatMetric(received !== null && lost !== null && packetCount > 0
                ? Math.max(0, lost) / packetCount * 100 : null, "%"),
            rtt: formatMetric(totalRtt !== null && rttSamples > 0
                ? totalRtt / rttSamples * 1_000 : null, "ms"),
        };

        for (const [metric, value] of Object.entries(metrics)) {
            results.querySelector(`[data-stat="${metric}"]`).textContent = value;
        }

        results.hidden = false;
        const status = completed ? "Mjerenje završeno" : "Mjerenje prekinuto";
        progress.textContent = `${status} · ${numberFormat.format(seconds)} s izmjereno`;
    }

    async function sample() {
        try {
            const stats = await peer.getStats();
            if (finished) return;

            const video = [...stats.values()].find(
                (entry) => entry.type === "outbound-rtp" && entry.kind === "video",
            );
            if (video) {
                if (firstVideo?.id !== video.id) {
                    firstVideo = video;
                    firstRemote = lastRemote = undefined;
                }
                lastVideo = video;

                const remote = stats.get(video.remoteId);
                if (remote?.type === "remote-inbound-rtp") {
                    if (firstRemote?.id !== remote.id) firstRemote = remote;
                    lastRemote = remote;
                }
            }

            const remaining = deadline - performance.now();
            if (remaining <= 0) {
                finish(true);
                return;
            }

            const elapsed = Math.floor((durationMs - remaining) / 1_000);
            progress.textContent = `Mjerenje u toku · ${elapsed} / 30 s`;
            timer = setTimeout(sample, Math.min(remaining, sampleIntervalMs));
        } catch (error) {
            if (finished) return;

            console.warn("Video diagnostics sampling failed", error);
            finish();
        }
    }

    sample();
    return finish;
}
