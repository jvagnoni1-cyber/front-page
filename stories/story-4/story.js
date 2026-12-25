// STORY: the bridge protest.
// Edit the words between the quote marks. Keep the quote marks and the commas.
// To use an apostrophe inside '...', put a backslash first, or wrap the text in "..." instead.

frontPage.addStory({
  title: 'The Ansell Bridge protest',
  summary: 'About 120 people, four lanes and a Tuesday morning.',
  subject: 'the protesters',   // completes: "Readers will see the protesters as ___."
  date: 'Wednesday 21 October',   // printed on the front page

  facts: [
    'About 120 protesters blocked all four lanes of Ansell Bridge from 7.40 am to 10.15 am on Tuesday.',
    'They want the state government to cancel a gas terminal in Port Ansell harbour. A petition against it has 48,000 signatures. Parliament has not debated it.',
    'The traffic queue reached 11 kilometres. An ambulance with a patient on board waited six minutes before protesters cleared a lane.',
    'Police arrested 31 people, aged 16 to 83. Under a law passed last year, blocking a bridge can mean up to two years in jail.',
    'Three protesters glued themselves to the road. One of them also glued his phone to his hand.',
    'Police used pepper spray twice. Nine people were treated for it, including a cyclist who was not part of the protest.',
    "A government report says the terminal would add 4 per cent to the state's emissions. It also says that without it, homes could run short of gas within three winters.",
    'The government says the terminal will create 900 jobs for two years and 60 jobs after that.'
  ],

  // file:   the name of the picture inside this story's "photos" folder
  // needed: what the photo should show. Also read out by screen readers.
  photos: [
    { file: 'photo-01.jpg', needed: 'Wide shot from above. The bridge full of people at one end, and a line of stopped cars going back into the distance.' },
    { file: 'photo-02.jpg', needed: "Tight. A police officer's hand gripping the arm of a woman in her eighties. Her face is screwed up. Same moment as photo 3." },
    { file: 'photo-03.jpg', needed: 'A few steps back. The officer is helping the woman up from the road. She is laughing and another officer has her walking stick. Same moment as photo 2.' },
    { file: 'photo-04.jpg', needed: 'Close-up of a man in his twenties, face painted green, shouting.' },
    { file: 'photo-05.jpg', needed: 'Detail. A hand glued flat to the road, with an empty tube of glue beside it.' },
    { file: 'photo-06.jpg', needed: 'A driver in work clothes standing beside his ute, arms thrown up, yelling.' },
    { file: 'photo-07.jpg', needed: 'An ambulance with its lights on. Protesters on both sides are lifting a long banner out of its way.' },
    { file: 'photo-08.jpg', needed: 'Two protesters in fish costumes sitting on the road, eating sandwiches.' },
    { file: 'photo-09.jpg', needed: "People on the kerb with red, streaming eyes. A young woman pours water over an older man's face." },
    { file: 'photo-10.jpg', needed: 'The harbour where the terminal will go. Two people fishing next to a government sign.' }
  ],

  quotes: [
    { name: 'Edith Marchetti', role: '83, retired nurse, arrested',
      text: "I've written eleven letters and I've had one reply, and it was addressed to Edward. So I brought a cushion and I sat down. The young officer was very kind. I told him I'd be back next week, and he said he was afraid of that." },
    { name: 'Callum Reyes', role: '22, protest organiser',
      text: "We know people were late for work and we know they hate us for it. But I grew up here, and I've already been evacuated for two floods and a fire. We tried being polite and nobody noticed. If it takes a traffic jam to get this on the front page, we'll do it again tomorrow." },
    { name: 'Shane Dorrington', role: '41, plumber, stuck for two hours',
      text: "I actually agree with them about the terminal. But I lost a morning's pay, and nobody on that bridge offered to cover it. My daughter was sitting next to me and she wanted to get out and join in." },
    { name: 'Lucy Okafor', role: 'paramedic, in the ambulance',
      text: "Six minutes is a long time when you've got somebody in the back. They moved as soon as they understood, and some of them were crying. My patient is fine. She might not have been, and I'd like them to think about that." },
    { name: 'Fiona Castellane', role: 'state energy minister',
      text: "Everyone has the right to protest. Nobody has the right to hold a city hostage. These people don't speak for the nine hundred families who will get a pay cheque from this project, and I won't be changing my mind because of a stunt." },
    { name: 'Tom Isherwood', role: '36, the cyclist',
      text: "I was riding to the dentist. I wasn't with anyone. I got a face full of pepper spray and then a protester washed my eyes out with her drink bottle and an officer found me a chair. I still had to pay for the dentist." }
  ],

  headlines: [
    'Ansell Bridge reopens after protest',
    '31 arrested over gas terminal',
    'They asked nicely 48,000 times',
    'Arrested at 83',
    'City held hostage',
    'Stuck on themselves'
  ]
});
