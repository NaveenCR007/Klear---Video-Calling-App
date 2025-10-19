import express from "express"
import { fileURLToPath } from 'url';
import path from 'path';
import fs from "fs"
import { Server } from 'socket.io'
import { createServer } from "https";

const app = express()
const port = 3000

// Convert import.meta.url to a proper file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// make entire 'client' folder static to apply images, css, etc..
app.use(express.static(path.join(__dirname, '../client')))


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
        methods: ['GET', 'POST']
    }
})

// It contains the details about offer and answer as an object
let offers = [
    // offererUserName
    // offer
    // offererICECandidates
    // answererUserName
    // answer
    // answererICECandidates
]


// It contains socket.id and username
let connectedUsers = [
    // username
    // id
]


// render landing page
app.get('/', (req, res) => {
    res.sendFile('index.html', { root: path.join(__dirname, '../client') })
})

// render calling/receiving page
app.get('/call', (req, res) => {
    res.sendFile('call.html', { root: path.join(__dirname, '../client') })
})


// A new user(socket) connected
io.on('connection', (socket) => {
    let userName = socket.handshake.auth.userName;
    let password = socket.handshake.auth.password

    // if the password is wrong, close the connection
    if (password !== "Naveen@135") {
        socket.disconnect(true);
        return;
    }

    // add the id and the username
    connectedUsers.push({
        socketId : socket.id,
        userName
    })

    // A new client(socket) is joined, if there are any offers(video calls) then send them
    if(offers.length > 0) {
        socket.emit('availableOffers', offers)
    }


    // receive the offer sent by the client1
    socket.on('newOffer', newOffer => {
        offers.push({
            offererUserName : userName,
            offer : newOffer,
            offererICECandidates : [],
            answererUserName : null,
            answer : null,
            answererICECandidates : []
        })
    })

    // someone just made a new call(new offer)
    // send the offer that just came(that's why we did .slice(-1)) to all the connected users(sockets) except the caller
    socket.broadcast.emit('newOfferAwaiting', offers.slice(-1))

    
    // This will send the offerICECandidates to the client2(remote peer)
    socket.on('newAnswer', (offerObj, ackFuntion)=> {

        // find the guy who made the offer(the one who called i.e client1)
        const socketToAnswer = connectedUsers.find(user=> user.userName == offerObj.offererUserName)

        // if user doesn't exist
        if(!socketToAnswer) {
            console.log("User doesn't exist");
            return;
        }


        // found his id and name
        const socketIdToAnswer = socketToAnswer.socketId;

        // Since the name is the user is store in both 'offers' object and 'connectedUser' array, let's find the 'offer' using the name
        const offerToUpdate = offers.find(o=> o.offererUserName == offerObj.offererUserName)


        if(!offerToUpdate) {
            console.log("No such offers exist");
            return;
        }
        
        // Found the offer!, let's send his ICE Candidates
        ackFuntion(offerToUpdate.offererICECandidates)

        // now let's add the answerer's(client2) info to this offerObj, because he has all info about client1, but client1 doesn't
        // We need both client to know others info to make a connection
        offerToUpdate.answer = offerObj.answer
        offerToUpdate.answererUserName = userName

        // Every socket has its own room
        // Let's send the modified 'offer' which has both offerer and answerer info to the guy who made this offer.
        // Now both client1 and client2 has the info about the offerer and the answerer
        socket.to(socketIdToAnswer).emit('answerResponse', offerToUpdate)
    }) 
})

server.listen(port, () => {
    console.log(`Listening on https://127.0.0.1:${port}`);
})