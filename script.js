function shortenURL() {

    // Mengambil URL dari input
    let url = document.getElementById("longUrl").value;

    // Mengambil tempat hasil
    let result = document.getElementById("result");

    // Memeriksa apakah input kosong
    if (url === "") {
        result.innerHTML = "Please enter a URL!";
        return;
    }

    // Memeriksa format URL
    try {
        new URL(url);
    } catch (error) {
        result.innerHTML = "Invalid URL!";
        return;
    }

    // Menampilkan URL
    result.innerHTML = "Your URL: " + url;

}