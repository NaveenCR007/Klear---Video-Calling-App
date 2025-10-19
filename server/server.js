import express from "express"
import { fileURLToPath } from 'url';
import path from 'path';
import fs from "fs"
import { Server } from 'socket.io'
import { createServer } from "https";

const app = express()
const port = 3000

// Read your certificate and key
const options = {
  key: fs.readFileSync(path.join(process.cwd(), "cert.key")),
  cert: fs.readFileSync(path.join(process.cwd(), "cert.crt")),
};


// creating a HTTPS server and connecting it with socket.io
const server = createServer(options, app)
const io = new Server(server, {
    cors: {
        origin: [
            "https://localhost",
            "https://192.168.31.131"
        ],
        methods : ['GET', 'POST']
    }
})

// Convert import.meta.url to a proper file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// make entire 'client' folder static to apply images, css, etc..
app.use(express.static(path.join(__dirname, '../client')))

// render landing page
app.get('/', (req, res) => {
    res.sendFile('index.html', { root: path.join(__dirname, '../client') })
})

// render calling/receiving page
app.get('/call', (req, res) => {
    res.sendFile('call.html', { root: path.join(__dirname, '../client') })
})


io.on('connection', (socket) => {
    let name = socket.handshake.auth.userName;
    let password = socket.handshake.auth.password

    // if the password is wrong, close the connection
    if(password !== "Naveen@135") {
        socket.disconnect(true);
        return;
    }
})

server.listen(port, () => {
    console.log(`Listening on https://127.0.0.1:${port}`);
})