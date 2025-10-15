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


// Joining a room
function handleSubmit(e) {
  e.preventDefault();

  let mail = document.getElementById('mail').value
  let id = document.getElementById('room').value

  console.log(JSON.stringify({mail, id}));
}

// Creating a room
function handleCreate(e) {
  e.preventDefault();

  let mail = document.getElementById('mail').value

  console.log(JSON.stringify({mail}));
}