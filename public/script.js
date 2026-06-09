const gallery = document.getElementById("gallery");

async function loadPhotos() {

    const response = await fetch("/photos");

    const photos = await response.json();

    gallery.innerHTML = "";

    photos.forEach(photo => {

        const img = document.createElement("img");

        img.src = photo;

        gallery.appendChild(img);

    });
}

async function uploadPhoto() {

    const file =
        document.getElementById("photoInput").files[0];

    const code =
        document.getElementById("partyCode").value;

    if (!file) {
        alert("Wybierz zdjęcie");
        return;
    }

    const formData = new FormData();

    formData.append("photo", file);
    formData.append("code", code);

    const response = await fetch("/upload", {
        method: "POST",
        body: formData
    });

    if (response.ok) {

        alert("Dodano zdjęcie");

        loadPhotos();

    } else {

        alert("Błędny kod imprezy");

    }
}

loadPhotos();

setInterval(loadPhotos, 3000);