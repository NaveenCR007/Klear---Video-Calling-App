import express from "express"
import { fileURLToPath } from 'url';
import path from 'path';
import {Server} from 'socket.io'
import { createServer } from "http";

const app = express()
const port = 3000

// creating a HTTP server and connecting it with socket.io
const server = createServer(app)
const io = new Server(server)

// Convert import.meta.url to a proper file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// make entire 'client' folder static to apply images, css, etc..
app.use(express.static(path.join(__dirname, '../client')))

// render landing page
app.get('/', (req, res)=> {
    res.sendFile('index.html', { root: path.join(__dirname, '../client') })
})

// render room joining page
app.get('/join', (req, res)=> {
    res.sendFile('joinRoom.html', {root : path.join(__dirname, '../client')})
})

// render room creating page
app.get('/create', (req, res)=> {
    res.sendFile('createRoom.html', {root : path.join(__dirname, '../client')})
})

io.on('connection', (socket)=> {
    console.log(`user created with id ${socket.id}`);
})

server.listen(port, ()=> {
    console.log(`Listening on http://127.0.0.1:${port}`);
})