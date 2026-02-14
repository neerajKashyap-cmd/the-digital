
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const FILE = "./data.json";

// middleware
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// ensure data file exists
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, JSON.stringify([]));
}

// helper functions
function readData() {
  return JSON.parse(fs.readFileSync(FILE, "utf-8"));
}

function writeData(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// home page
app.get("/", (req, res) => {
  res.render("index", { result: null });
});

// SAVE MESSAGE (user gives date + time)
app.post("/save", (req, res) => {
  const { message, openDateTime } = req.body;

  if (!message || !openDateTime) {
    return res.render("index", {
      result: "Message aur Date-Time dono required hai"
    });
  }

  const data = readData();
  const id = data.length + 1;

  data.push({
    id,
    message,
    openDateTime
  });

  writeData(data);

  res.render("index", {
    result: `Message saved successfully. Your Message ID is ${id}`
  });
});

// OPEN SPECIFIC MESSAGE (STRICT DATE + TIME CHECK)
app.post("/open", (req, res) => {
  const { id } = req.body;
  const data = readData();

  const msg = data.find(m => m.id == id);

  if (!msg) {
    return res.render("index", {
      result: "Invalid Message ID"
    });
  }

  const now = new Date();
  const unlockTime = new Date(msg.openDateTime); // IMPORTANT LINE

  if (isNaN(unlockTime.getTime())) {
    return res.render("index", {
      result: "Stored date-time is invalid"
    });
  }

  if (now < unlockTime) {
    return res.render("index", {
      result: `Message will open after ${msg.openDateTime}`
    });
  }

  res.render("index", {
    result: `(${msg.openDateTime}) → ${msg.message}`
  });
});

// server start
app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
