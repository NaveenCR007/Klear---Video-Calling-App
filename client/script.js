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
const socket = io.connect('https://192.168.31.131:3000/');
console.log("User created");


// since we can only access the media(like mic, camera), it will not work on 'http', we need 'https'

// so we need to install some certificates to make our connection 'https'

