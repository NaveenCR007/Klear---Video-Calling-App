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

// Init socket.io
const socket = io();
console.log("User created");

// Creating a room ID - (6 digit)
function generateID() {
  return Math.floor(100000 + Math.random() * 900000);
}

// Joining a room
function handleJoin(e) {
  e.preventDefault();
  let id = document.getElementById('room').value

  if(!id) {
    return alert("Enter a room id")
  }

  socket.emit('join-room', id)
}

let join = document.getElementById('join')

join.addEventListener('click', () => {
  let div = document.getElementsByClassName('id')[0]
  div.classList.add('hidden')

  let joinRoom = document.getElementsByClassName('joinID')[0]
  joinRoom.classList.remove('hidden')
  joinRoom.classList.add('flex')
})


// Creating a room
let createRoom = document.getElementById('create')

createRoom.addEventListener('click', () => {
  let joinRoom = document.getElementsByClassName('joinID')[0]
  joinRoom.classList.add('hidden')
  joinRoom.classList.remove('flex')

  let roomID = generateID()
  console.log("New room created with id:" + roomID);
  let div = document.getElementsByClassName('id')[0]

  div.classList.toggle('hidden')
  div.textContent = roomID
})