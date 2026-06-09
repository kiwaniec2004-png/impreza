const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() +
            "-" +
            Math.random().toString(36).substring(2, 8) +
            path.extname(file.originalname)
        );
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 15 * 1024 * 1024
    }
});

app.post("/upload", upload.single("photo"), (req, res) => {

    if (!req.body.code || req.body.code !== process.env.PARTY_CODE) {
        return res.status(401).json({
            error: "Nieprawidłowy kod imprezy"
        });
    }

    res.json({
        success: true
    });
});

app.get("/photos", (req, res) => {

    const files = fs.readdirSync("uploads");

    const photos = files
        .sort((a, b) => {
            return fs.statSync(`uploads/${b}`).mtime -
                   fs.statSync(`uploads/${a}`).mtime;
        })
        .map(file => `/uploads/${file}`);

    res.json(photos);
});

app.post("/admin/login", (req, res) => {

    if (req.body.password === process.env.ADMIN_PASSWORD) {
        return res.json({
            success: true
        });
    }

    res.status(401).json({
        success: false
    });
});

app.delete("/photo/:name", (req, res) => {

    const file = path.join("uploads", req.params.name);

    if (fs.existsSync(file)) {
        fs.unlinkSync(file);
    }

    res.json({
        success: true
    });
});

app.get("/download-all", (req, res) => {

    const archive = archiver("zip");

    res.attachment("zdjecia-impreza.zip");

    archive.pipe(res);

    archive.directory("uploads/", false);

    archive.finalize();
});

app.listen(process.env.PORT || 3000, () => {
    console.log("Serwer uruchomiony");
});