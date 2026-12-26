// STORY: the footballer.
// Edit the words between the quote marks. Keep the quote marks and the commas.
// To use an apostrophe inside '...', put a backslash first, or wrap the text in "..." instead.

frontPage.addStory({
  title: 'Jai Merrick and the kebab shop',
  summary: 'A star footballer, a push and nine phones, at two in the morning.',
  subject: 'Jai Merrick',   // completes: "Readers will see Jai Merrick as ___."
  date: 'Monday 14 September',   // printed on the front page

  facts: [
    'Jai Merrick, 24, captain of the Port Ansell Gannets, was outside Sultan Kebabs at 2.10 am on Sunday, five days before a final. He was wearing his club blazer and thongs.',
    'Security footage shows Merrick pushing Corey Blunt, 31, who falls backwards over a sandwich board. It lasts 48 seconds and has no sound.',
    'Blunt needed four stitches above his eye. In March, a man died after one punch outside a pub two streets away.',
    'A worker at the shop told police that Blunt had been shouting at her and would not leave. Staff have called police about abusive customers five times this year.',
    'Merrick has been fined by his club twice in three seasons, both times for breaking curfew.',
    'Merrick stayed until police came, then paid for everyone in the queue. The bill was $214.',
    'At least nine people filmed it. By Sunday night one video had been watched 1.3 million times.',
    'Merrick has run a free football clinic every Tuesday for three years. About 70 children go.'
  ],

  // file:   the name of the picture inside this story's "photos" folder
  // needed: what the photo shows. Also read out by screen readers.
  photos: [
    { file: 'photo-01.jpg', needed: 'Wide shot of the street at 2 am. Kebab shop sign glowing on the wet road, a crowd on the footpath looking in.' },
    { file: 'photo-02.jpg', needed: 'Tight. Merrick, in a blazer, with one arm straight out. The other man is falling backwards. Nobody else in frame. Same moment as photo 3.' },
    { file: 'photo-03.jpg', needed: 'The whole scene. A young shop worker stands behind Merrick in the doorway. He is between her and the man who is falling. Same moment as photo 2.' },
    { file: 'photo-04.jpg', needed: 'Close-up of Merrick under a street light. Eyes down, jaw set, a stain on his collar.' },
    { file: 'photo-05.jpg', needed: 'Detail. A dropped kebab on the footpath beside a sandwich board lying flat.' },
    { file: 'photo-06.jpg', needed: 'Merrick alone in the middle of a ring of people, every one of them holding up a phone.' },
    { file: 'photo-07.jpg', needed: 'Merrick in team colours, arms raised, in front of a full grandstand.' },
    { file: 'photo-08.jpg', needed: 'Merrick crouching with a football, talking to a group of small children in football boots.' },
    { file: 'photo-09.jpg', needed: 'Corey Blunt on his front step the next day, tape above one eye, holding a mug.' },
    { file: 'photo-10.jpg', needed: "The club's ground, empty. The gate is shut and a big poster of Merrick hangs beside it." }
  ],

  quotes: [
    { name: 'Corey Blunt', role: '31, the man who fell',
      text: "I said something stupid and I'm not proud of it. He put a hand in my chest and I went over the sign. I've had worse from my sister. But if I'd been the one who pushed him, I'd have spent the night in a cell." },
    { name: 'Yasmin Demir', role: '20, works at Sultan Kebabs',
      text: "He was yelling at me about chilli sauce and he wouldn't move back. Jai asked him twice, really quietly. Then he pushed him, and it was hard, and that scared me a bit too. Afterwards he stood at the door until I'd locked up." },
    { name: 'Wendy Stannard', role: 'coach, Port Ansell Gannets',
      text: "Jai shouldn't have been out at that hour, five days before a final, and he knows it. I expect more from a captain. I also know who he is at seven in the morning when nobody's watching, and he'll be playing on Friday." },
    { name: 'Senior Sergeant Paul Rennie', role: 'Port Ansell police',
      text: "We've looked at the footage and spoken to both men. Nobody has made a complaint. Being famous doesn't put you above the law, and it doesn't mean we go looking for something to charge you with." },
    { name: 'Tahlia Brooks', role: '19, filmed it',
      text: 'I only started filming because it was him. Everyone was yelling at him to do something. Then he did, and it went completely quiet, and about ten seconds later people were asking him for selfies.' },
    { name: 'Priya Nair', role: 'mother of a boy at the clinic',
      text: "My son has his poster on the bedroom wall. He asked me if Jai was one of the bad guys now. I said grown-ups make mistakes. He said Jai taught him to walk away, and I didn't have an answer for that." }
  ],

  headlines: [
    'Police speak to Merrick after scuffle outside kebab shop',
    'One push, nine phones',
    'He asked him twice',
    'What do we tell the kids?',
    'Captain Chaos',
    'Doner and dusted'
  ]
});
