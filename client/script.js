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
let name = "Naveen" + Math.floor(1000 + Math.random() * 9000)
document.getElementById('user-name').textContent = name

let password = "Naveen@135"

// Init socket.io
const socket = io.connect('https://192.168.31.131:3000/', {
  auth : { // send username, password to the server
    userName, password
  }
});

// since we can only access the media(like mic, camera), it will not work on 'http', we need 'https'
// so we need to install some certificates to make our connection 'https'


// get the video elements
let localVideoEl = document.getElementById('local-vid')
let RemoteVideoEl = document.getElementById('remote-vid')


let localStream; // to hold local video/audio stream
let remoteStream; // to hold remote video/audio stream
let peerConnection; // this is where two clients use to talk
let didIOffer = false;

// STUN servers(they show the way to connect to client) initialization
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


// when client initializes a call
const call = async() => {
  // get the user media
  await fetchUserMedia()

  // create offer time

}


// Getting user's camera and mic access
function fetchUserMedia() {
  return new Promise(async (resolve, reject) => {

    try {
      let stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });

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


// call the 'call' function when user click on call button
document.getElementById('call').addEventListener('click', call);