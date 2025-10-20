function toggleAns(el) {
  const answer = el.nextElementSibling

  answer.classList.toggle('hidden')
  el.classList.toggle('rounded-b-0')
  el.classList.toggle('rounded-t-lg')
  el.classList.toggle('rounded-lg')
  answer.classList.toggle('bg-gray-200')


  const img = el.querySelector('img')

  if (img.src.includes('add_24dp')) {
    img.src = 'public/check_indeterminate_small_24dp_5084C1_FILL0_wght400_GRAD0_opsz24.svg'
  } else {
    img.src = 'public/add_24dp_5084C1_FILL0_wght400_GRAD0_opsz24.svg'
  }
}

// create a user name
let userName = "Naveen" + Math.floor(1000 + Math.random() * 9000)
document.getElementById('user-name').textContent = userName;

let password = "Naveen@135"

// Init socket.io
const socket = io.connect('https://192.168.31.131:3000/', {
  auth: { // send username, password to the server
    userName, password
  }
});

// since we can only access the media(like mic, camera), it will not work on 'http', we need 'https'
// so we need to install some certificates to make our connection 'https'


// get the video elements
let localVideoEl = document.getElementById('local-vid')
let remoteVideoEl = document.getElementById('remote-vid')


let localStream; // to hold local video/audio stream
let remoteStream; // to hold remote video/audio stream
let peerConnection; // this variable contains perr connection created by clients and the tracks
let didIOffer = false;

// STUN servers(they give ICE candidates, which show the ways to connect to client) initialization

let peerConfig = {
  iceServers: [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:stun1.l.google.com:19302'
      ]
    }
  ]
}


// when client1 starts a call
const call = async (e) => {

  // get the user media
  await fetchUserMedia()

  // create peer connection with our STUN Servers
  await createPeerConnection();


  // create an offer -> Step 4
  // If client 1 click on call button then he is the offerer
  try {
    console.log('Creating an offer!!!');
    const offer = await peerConnection.createOffer();
    console.log(offer);

    // set the 'offer' as local description
    await peerConnection.setLocalDescription(offer);
    didIOffer = true; // we are the one who created offer
    socket.emit('newOffer', offer) // send the offer to the server
  } catch (err) {
    console.log(err);
  }
}


// create the same things(all the 4 steps) to the remote peer(client2)
// This funtion will be called in 'socketListner.js'
const answerOffer = async (offerObj) => {
  await fetchUserMedia()
  await createPeerConnection(offerObj)

  const answer = await peerConnection.createAnswer()
  console.log("Created an answer!!");

  // Since this is client 2, the local for this will be 'answer'
  await peerConnection.setLocalDescription(answer)
  console.log(offerObj);
  console.log(answer);


  // assing the 'answer' to the 'offerObj'
  // This 'offerObj' already has client1's name, ice candidates and offer
  // we are adding client2's info here
  offerObj.answer = answer

  // send this to the server and expect ICE candidates of client1 in return
  // This will send ICE candidates of client1, add those candidates to the client2's peerConnection.
  // Boom! now you know how to get to the client1
  let offererICECandidates = await socket.emitWithAck('newAnswer', offerObj)

  // adding the client1's ICE Canididates to 'answerIceCandidates[]'
  offererICECandidates.forEach(candidate => {
    peerConnection.addIceCandidate(candidate)
    console.log("Added new ICE Candidate");
  })
}


// Adding the remoteDesc for the client1
const addAnswer = async (offerObj) => {
  // At this point, the 'answer' and 'offer' are exchanged
  await peerConnection.setRemoteDescription(offerObj.answer)
}


// Getting user's camera and mic access -> Step 1
function fetchUserMedia() {
  return new Promise(async (resolve, reject) => {

    try {
      let stream = await navigator.mediaDevices.getUserMedia({ video: true });

      // add the video stream to local video element
      localVideoEl.srcObject = stream

      // add the stream object to localStream element to send it to the remote client
      localStream = stream
      resolve();
    } catch (err) { // user didn't give permission for media access
      console.log(err);
      reject()
    }
  })
}


// create perr connection -> Step 2
// If you are creating an offer(let's say client 1), then you don't need 'offerObj'
function createPeerConnection(offerObj) {
  return new Promise(async (resolve, reject) => {
    // RTC peerConnection is the thing that creates connection
    // We will pass 'peerConfig' object which contains STUN server, which will fetch ICE Candidates

    // This will create connection
    peerConnection = new RTCPeerConnection(peerConfig)

    // Create an empty stream which will contain video and audio, if remote peer send it!
    remoteStream = new MediaStream()
    
    // add the remoteStream to the remote video element
    remoteVideoEl.srcObject = remoteStream


    // now add our local tracks(audio, video) to the peer connection
    // Add the tracks(Local) -> Step 3
    localStream.getTracks().forEach(track => {
      // add all the tracks from the local stream to the peer connection
      // addTrack(track, path where track exist)
      peerConnection.addTrack(track, localStream)
    })


    // If a new ICE Server found, send it to the server
    peerConnection.addEventListener('icecandidate', (e) => {
      console.log("ICE Candidate found!!!!");
      console.log(e);

      if (e.candidate) {
        socket.emit('sendIceCandidateToSignalServer', {
          iceCandidates: e.candidate,
          iceUserName: userName,
          didIOffer
        })
      }
    })


    // Get the tracks(Remote)
    // The 'track' event will only fire after the remote peer has accepted your offer and sent back an answer SDP.
    peerConnection.addEventListener('track', e => {
      console.log("Got tracks from the other peer!!!, we did it....");

      // add all those tracks to the remoteStream
      // e -> RTCTrackEvent
      e.streams[0].getTracks().forEach(track => {
        remoteStream.addTrack(track, remoteStream)
        console.log("This is the moment... we are adding the other peer's tracks, yoho!!!");
      })
    })


    // If we are the receiver(client 2), the we will get the 'OfferObj'
    // Set that to the remoteDescription
    // 'offerObj' has both 'answer' and 'offer'
    if (offerObj) {
      await peerConnection.setRemoteDescription(offerObj.offer)
      console.log("Added remoteDescription for answerer");
    }

    resolve()
  })
}


// adding the ICE candidates that are received from either client1 or client2
const addNewIceCandidates = (iceCandidate) => {
  peerConnection.addIceCandidate(iceCandidate)
  console.log("Added new received ice candidate");
}

// call the 'call()' function when user clicks on call button
document.getElementById('call').addEventListener('click', call);