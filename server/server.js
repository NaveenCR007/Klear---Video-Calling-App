import express from "express"
import { fileURLToPath } from 'url';
import path from 'path';
const app = express()
const port = 3000

// Convert import.meta.url to a proper file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// make entire 'client' folder static to apply images, css, etc..
app.use(express.static(path.join(__dirname, '../client')))

app.get('/', (req, res)=> {
    res.sendFile('index.html', { root: path.join(__dirname, '../client') })
})

app.listen(port, ()=> {
    console.log(`Listening on http://127.0.0.1:${port}`);
})