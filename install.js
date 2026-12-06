(function () {
  const HIDE_KEY = "moonlander-hide-desktop-tip";
  const tip = document.getElementById("desktop-tip");
  const text = document.getElementById("desktop-tip-text");
  const installBtn = document.getElementById("desktop-install");
  const dismissBtn = document.getElementById("desktop-dismiss");
  if (!tip || !text || !installBtn || !dismissBtn) return;

  let deferredPrompt = null;

  function hiddenByUser() {
    try {
      return localStorage.getItem(HIDE_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function isStandalone() {
    return window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
  }

  function show(message, withInstall) {
    text.textContent = message;
    installBtn.hidden = !withInstall;
    tip.hidden = false;
  }

  function hide() {
    tip.hidden = true;
  }

  function fileTip() {
    const ua = navigator.userAgent || "";
    if (/Windows/i.test(ua)) {
      return "Double-click Play Moonlander.html in this folder whenever you want to play. For a desktop icon, double-click Add Desktop Icon.bat once.";
    }
    if (/Mac OS X|Macintosh/i.test(ua)) {
      return "Double-click Play Moonlander.html in this folder whenever you want to play. For a desktop icon, open Terminal in this folder, run chmod +x \"Add Desktop Icon.command\", then double-click that file.";
    }
    if (/Linux|X11|CrOS/i.test(ua)) {
      return "Double-click Play Moonlander.html in this folder whenever you want to play. For a desktop icon, run sh \"Add Desktop Icon.sh\" once in this folder.";
    }
    return "Double-click Play Moonlander.html in this folder whenever you want to play.";
  }

  function safariTip() {
    const ua = navigator.userAgent || "";
    const ios = /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (ios) return "To keep Moonlander on your home screen, tap Share, then Add to Home Screen.";
    return "To put Moonlander on your desktop, use the File menu, then Add to Dock.";
  }

  function isSafari() {
    const ua = navigator.userAgent || "";
    return /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Android|Firefox/i.test(ua);
  }

  dismissBtn.addEventListener("click", function () {
    try {
      localStorage.setItem(HIDE_KEY, "1");
    } catch (err) {
      // Private mode can block storage. Hiding for this visit is enough.
    }
    deferredPrompt = null;
    hide();
  });

  installBtn.addEventListener("click", function () {
    if (!deferredPrompt || typeof deferredPrompt.prompt !== "function") return;
    const prompt = deferredPrompt;
    deferredPrompt = null;
    hide();
    const pending = prompt.prompt();
    const finish = function () {
      if (prompt.userChoice && prompt.userChoice.then) {
        prompt.userChoice.then(function () {}).catch(function () {});
      }
    };
    if (pending && pending.then) pending.then(finish).catch(function () {});
    else finish();
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    hide();
  });

  if (!isStandalone() && !hiddenByUser()) {
    if (location.protocol === "file:") show(fileTip(), false);
    else if (isSafari()) show(safariTip(), false);
  }

  window.addEventListener("beforeinstallprompt", function (event) {
    if (isStandalone() || hiddenByUser()) return;
    event.preventDefault();
    deferredPrompt = event;
    show("Add Moonlander to your desktop. Your browser will ask you to confirm.", true);
  });

  if (location.protocol === "https:" || location.protocol === "http:") {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "manifest.webmanifest";
    document.head.appendChild(manifest);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }
})();
