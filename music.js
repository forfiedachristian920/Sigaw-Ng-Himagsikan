const homeMusic = document.getElementById("homeMusic");
const contentMusic = document.getElementById("contentMusic");

// HOMEPAGE MUSIC
if (homeMusic) {
    homeMusic.volume = 0.3;

    document.addEventListener("preloader-done", function () {
        homeMusic.currentTime = 13; // Start at 0:13

        homeMusic.play().catch(error => {
            console.log("Homepage music playback blocked:", error);
        });
    }, { once: true });
}

// CONTENT MUSIC
if (contentMusic) {
    contentMusic.volume = 0.09;

    const START_TIME = 62; // 1:02
    const shouldPlay = sessionStorage.getItem("playContentMusic") === "true";

    if (shouldPlay) {
        const savedTime = parseFloat(sessionStorage.getItem("contentMusicTime"));
        const savedAt = parseFloat(sessionStorage.getItem("contentMusicSavedAt"));
        const wasPlaying = sessionStorage.getItem("contentMusicPlaying") === "true";
        let started = false;

        function getResumeTime() {
            if (isNaN(savedTime)) return START_TIME;
            let t = savedTime;
            if (wasPlaying && !isNaN(savedAt)) t += (Date.now() - savedAt) / 1000;
            const d = contentMusic.duration;
            if (isFinite(d) && d > 0) t = t % d;
            return t;
        }

        function saveState() {
            if (!started) return; // huwag i-overwrite ang saved time habang hindi pa nagpe-play
            sessionStorage.setItem("contentMusicTime", contentMusic.currentTime);
            sessionStorage.setItem("contentMusicSavedAt", Date.now());
            sessionStorage.setItem("contentMusicPlaying", !contentMusic.paused);
        }

        // Lalabas lang kapag na-block ng browser ang autoplay
        let unlockBtn = null;
        function showUnlock() {
            if (unlockBtn || started) return;
            unlockBtn = document.createElement("button");
            unlockBtn.type = "button";
            unlockBtn.textContent = "🔊 I-play ang musika";
            unlockBtn.style.cssText =
                "position:fixed;right:16px;bottom:16px;z-index:2147483647;padding:10px 16px;" +
                "font:16px 'IM Fell English',Georgia,serif;color:#f1dfbd;background:#4a331d;" +
                "border:1px solid #1d130a;border-radius:4px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)";
            unlockBtn.addEventListener("click", e => { e.stopPropagation(); tryPlay(); });
            document.body.appendChild(unlockBtn);
        }
        function hideUnlock() {
            if (unlockBtn) { unlockBtn.remove(); unlockBtn = null; }
        }

        const GESTURES = ["pointerup", "mouseup", "click", "keydown", "touchend"];
        function armGestures() {
            const h = () => {
                GESTURES.forEach(ev => document.removeEventListener(ev, h, true));
                tryPlay();
            };
            GESTURES.forEach(ev => document.addEventListener(ev, h, true));
        }

        function tryPlay() {
            if (!started) contentMusic.currentTime = getResumeTime();
            const p = contentMusic.play();
            if (p && p.then) {
                p.then(() => {
                    started = true;
                    hideUnlock();
                }).catch(err => {
                    console.log("Content music blocked, waiting for interaction:", err);
                    showUnlock();
                    armGestures();
                });
            }
        }

        function init() {
            if (contentMusic.readyState >= 1) tryPlay();
            else contentMusic.addEventListener("loadedmetadata", tryPlay, { once: true });
        
        }
        init();

        contentMusic.addEventListener("timeupdate", saveState);
        window.addEventListener("pagehide", saveState);
        window.addEventListener("beforeunload", saveState);
        document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") saveState();
});
        document.addEventListener("click", e => { if (e.target.closest && e.target.closest("a")) saveState(); }, true);

        window.addEventListener("pageshow", e => {
            if (e.persisted) { started = false; tryPlay(); }
        });
    }
}