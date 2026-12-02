// Backend URL Shortener untuk Cloudflare Workers + Workers KV.
// KV binding yang dibutuhkan: LINKS

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
};

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
}

function makeCode(length = 7) {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const random = new Uint8Array(length);
    crypto.getRandomValues(random);
    return Array.from(random, byte => chars[byte % chars.length]).join("");
}

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (request.method === "OPTIONS") {
            return new Response(null, { headers: corsHeaders });
        }

        // Endpoint untuk membuat tautan pendek.
        if (url.pathname === "/api/shorten" && request.method === "POST") {
            let body;
            try {
                body = await request.json();
            } catch {
                return json({ error: "Format permintaan tidak valid." }, 400);
            }

            let destination;
            try {
                destination = new URL(body.url);
                if (!["http:", "https:"].includes(destination.protocol)) {
                    throw new Error("Protokol tidak didukung.");
                }
            } catch {
                return json({ error: "Masukkan URL http atau https yang valid." }, 400);
            }

            // Coba beberapa kali jika kode acak kebetulan sudah dipakai.
            let code;
            for (let attempt = 0; attempt < 5; attempt++) {
                const candidate = makeCode();
                const existing = await env.LINKS.get(candidate);
                if (!existing) {
                    code = candidate;
                    break;
                }
            }

            if (!code) {
                return json({ error: "Tidak bisa membuat kode saat ini. Coba lagi." }, 503);
            }

            await env.LINKS.put(code, destination.toString());
            return json({ code, shortUrl: `${url.origin}/${code}` }, 201);
        }

        // Akses /kode akan mengalihkan pengunjung ke URL tujuan.
        if (request.method === "GET" && url.pathname !== "/") {
            const code = url.pathname.slice(1);

            // Jangan menganggap path multi-segmen sebagai kode.
            if (!code || code.includes("/")) {
                return new Response("Not found", { status: 404 });
            }

            const destination = await env.LINKS.get(code);
            if (!destination) {
                return new Response("Tautan tidak ditemukan atau sudah tidak tersedia.", {
                    status: 404,
                    headers: { "Content-Type": "text/plain; charset=utf-8" }
                });
            }

            return Response.redirect(destination, 302);
        }

        return new Response("URL Shortener API aktif.", {
            headers: { ...corsHeaders, "Content-Type": "text/plain; charset=utf-8" }
        });
    }
};
