// GANTI nilai ini setelah Cloudflare Worker kamu berhasil di-deploy.
// Contoh: https://url-shortener-api.nama-akun.workers.dev
const API_BASE = "PASTE_URL_CLOUDFLARE_WORKER_KAMU_DI_SINI";

const form = document.getElementById("shortenForm");
const urlInput = document.getElementById("longUrl");
const submitButton = document.getElementById("submitButton");
const resultBox = document.getElementById("resultBox");
const shortUrlLink = document.getElementById("shortUrl");
const copyButton = document.getElementById("copyButton");
const statusMessage = document.getElementById("statusMessage");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const longUrl = urlInput.value.trim();
    statusMessage.textContent = "";
    resultBox.hidden = true;

    // Periksa alamat URL di browser sebelum dikirim ke server.
    try {
        const parsedUrl = new URL(longUrl);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Protokol URL harus http atau https.");
        }
    } catch {
        statusMessage.textContent = "Masukkan URL lengkap yang valid, misalnya https://example.com";
        return;
    }

    if (API_BASE.startsWith("PASTE_")) {
        statusMessage.textContent = "Backend belum diatur. Ikuti petunjuk di README.md untuk memasang Cloudflare Worker.";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Memproses...";

    try {
        const response = await fetch(`${API_BASE}/api/shorten`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: longUrl })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Tautan gagal dibuat.");
        }

        shortUrlLink.href = data.shortUrl;
        shortUrlLink.textContent = data.shortUrl;
        resultBox.hidden = false;
    } catch (error) {
        statusMessage.textContent = error.message || "Terjadi kesalahan. Coba lagi.";
    } finally {
        submitButton.disabled = false;
        submitButton.innerHTML = 'Persingkat <span aria-hidden="true">↗</span>';
    }
});

copyButton.addEventListener("click", async function () {
    try {
        await navigator.clipboard.writeText(shortUrlLink.href);
        copyButton.textContent = "Tersalin!";
        setTimeout(() => { copyButton.textContent = "Salin"; }, 1600);
    } catch {
        statusMessage.textContent = "Gagal menyalin otomatis. Salin tautan secara manual.";
    }
});
