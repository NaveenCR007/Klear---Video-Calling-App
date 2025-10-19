// someone sent an new offer(made a video call), so let's create an answer button!!
socket.on('newOfferAwaiting', offers=> {
    createOfferEls(offers)
})


// when a new user(socket) connects, show him all the offers we have and create the buttons for each offer
socket.on('availableOffers', offers => {
    createOfferEls(offers)
})


// This works for client1
socket.on('answerResponse', offer=> {
    // This function will set the 'answer' as remoteDescription
    addAnswer(offer)
})


// This works for both clients depends on who called it.
// if client1 called it, then the candidates are sent to client2, if client2 vice versa
socket.on('receivedCandidatesFromServer', iceCandidate=> {
    addNewIceCandidates(iceCandidate)
})


// create a button for all the offers
function createOfferEls(offers) {
    let buttonDiv = document.getElementById('answer')
     buttonDiv.innerHTML = '' // clearing old buttons

    offers.forEach(o => {
        let div = document.createElement('div')
        div.innerHTML = `<button class="py-1.5 px-4 text-sm bg-green-400 text-black font-semibold mr-2 rounded-4xl border">Answer ${o.offererUserName}</button>`
        div.addEventListener('click', ()=> answerOffer(o))
        buttonDiv.appendChild(div)
    })
}