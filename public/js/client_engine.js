// public/js/client_engine.js
// Client-side Authoritative Game Engine & Score Ledger for GitHub Pages execution

const CLIENT_COMPETITION_PACK = {
  "id": "official_gwics_v1",
  "name": "BOT OR NOT? \u00b7 GWiCS Championship Pack",
  "version": "1.0.0",
  "author": "Graduate Women in Computing Society (GWiCS)",
  "practiceQuestion": {
    "id": "practice_01",
    "round": 0,
    "title": "Practice Question",
    "type": "image",
    "prompt": "Was this image photographed or generated using AI?",
    "mediaId": "media_practice_01",
    "options": [
      "Photographed",
      "AI-generated"
    ],
    "answer": "AI-generated",
    "hint": "Look at the symmetry of the reflections on the glass table and check fine text.",
    "tell": "The reflections on the glass don't match the light fixtures, and text in the background is blurred and distorted.",
    "provenance": "Synthesized with FLUX.1 for orientation calibration.",
    "isPractice": true
  },
  "rounds": [
    {
      "roundNumber": 1,
      "title": "Reality Check",
      "subtitle": "Six images. Can you identify their origin?",
      "historicalContext": "Computer-made images have a long history. Artist Harold Cohen began exploring computer-generated art decades before today's image generators. His AARON project helped develop the relationship between programming and art beginning in the late 1960s.",
      "timeLimitSeconds": 25,
      "questions": [
        {
          "id": "r1_q1",
          "subject": "Campus walkway",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_walkway_01",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Compare the direction of the light with the shadows and reflections, and inspect text on posters.",
          "tell": "AI-generated: The directional signs contain pseudo-words ('NROGTN', 'SCLUEIA'), the bulletin board posters feature garbled text ('LOREM EPSUV', 'PELMA FESTVL'), and shadows fall in conflicting directions.",
          "provenance": "Midjourney v6.1 generation (prompt: 'photorealistic smartphone photo of a busy university campus walkway, daytime')",
          "origin": "AI"
        },
        {
          "id": "r1_q2",
          "subject": "Hands holding coffee cup",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_hands_02",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Check finger counts, cuticle lines, and skin creases wrapping around the ceramic mugs.",
          "tell": "Photographed: Five anatomically accurate fingers per hand, natural wrinkles and creases on the knuckles, genuine skin translucency and cuticles wrapping around real ceramic coffee mugs.",
          "provenance": "Verified authentic photograph: 'Person Holding Mug on Table' (Wikimedia Commons CC0).",
          "origin": "HUMAN"
        },
        {
          "id": "r1_q3",
          "subject": "City skyline at sunset",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_skyline_03",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Look closely at the architectural logic of repeating windows and river water reflections.",
          "tell": "AI-generated: The river water reflections do not align with individual spire heights, window grids blur unnaturally, and hybrid skyscrapers do not exist in real Newark.",
          "provenance": "DALL-E 3 synthesis ('photorealistic smartphone photo of Newark NJ skyline at sunset from across the Passaic river')",
          "origin": "AI"
        },
        {
          "id": "r1_q4",
          "subject": "Messy study desk",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_desk_04",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Inspect the open textbook formulas, readable laptop textbook title, and handwritten margin notes.",
          "tell": "Photographed: Genuine engineering study session—the laptop screen shows a real textbook title ('Principles of Electric Machines'), open pages feature authentic mathematical formulas and circuit diagrams, and notes contain real handwriting.",
          "provenance": "Verified authentic photograph: 'A Student’s Reading Table in a home' (Wikimedia Commons CC-BY-SA 4.0).",
          "origin": "HUMAN"
        },
        {
          "id": "r1_q5",
          "subject": "Student portrait",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_portrait_05",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Inspect earring asymmetry, hairline contact with background, and skin sheen.",
          "tell": "AI-generated: Mismatched earring geometry (silver hoop on right ear vs dangling drop earring on left ear), slight plastic sheen across cheekbones, and background bokeh melting into shoulder fabric.",
          "provenance": "Stable Diffusion XL generation ('photorealistic portrait of smiling graduate student on campus')",
          "origin": "AI"
        },
        {
          "id": "r1_q6",
          "subject": "Campus architecture with unusual reflections",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_courtyard_06",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Do not assume that an unusual angle or strange lens perspective automatically means AI.",
          "tell": "Photographed: Reality can look weirder than AI. The distorted geometric reflection is an actual architectural faceted glass curtain wall on the Freiburg University Library reflecting surrounding historic buildings.",
          "provenance": "Verified authentic photograph: Universitätsbibliothek Freiburg faceted glass facade (Wikimedia Commons CC-BY-SA 4.0).",
          "origin": "HUMAN"
        }
      ]
    },
    {
      "roundNumber": 2,
      "title": "Between the Lines",
      "subtitle": "Words can suggest personality and intention. Which passage was written by a human?",
      "historicalContext": "The original imitation game centered on conversation. Words can suggest personality, emotion, and intention, even when the writer is hidden. In his 1950 paper, Alan Turing proposed exploring machine intelligence through text-based interaction.",
      "timeLimitSeconds": 40,
      "questions": [
        {
          "id": "r2_q1",
          "type": "text",
          "brief": "Apologize for missing a group meeting",
          "passageA": "Hey team, I'm so sorry I couldn't make it to our sync earlier today. My laptop froze during an OS update and locked me out of Slack. I've already reviewed the shared Google doc and left comments on section 3. Let me know what else I can take on tonight!",
          "passageB": "Dear colleagues, please accept my sincere apologies for my unanticipated absence from our scheduled meeting today. Regrettably, unforeseen technical difficulties impeded my connectivity. I remain deeply committed to our collective objectives and look forward to diligently reviewing all disseminated notes at your earliest convenience.",
          "humanAuthor": "Passage A",
          "answer": "Passage A",
          "hint": "Compare how each passage handles the specific situation, rather than judging grammar alone.",
          "tell": "Passage A has natural casual urgency, specific grounding (laptop freeze, section 3 comments), whereas Passage B uses overly formal generic padding.",
          "provenance": "Passage A written by NJIT eboard volunteer; Passage B generated by Claude 3.5 Sonnet."
        },
        {
          "id": "r2_q2",
          "type": "text",
          "brief": "Describe walking across campus in the rain",
          "passageA": "The rain descended upon the historic grounds like a liquid veil, transforming the campus pathways into shimmering mirrors of contemplative beauty. Each droplet danced gracefully across the asphalt, inviting scholarly reflections on the serene passage of time amid autumnal splendor.",
          "passageB": "Wind kept flipping my cheap umbrella inside out right outside the library. By the time I dashed into the CS building, my sneakers were completely soaked and squeaking down the hallway. At least the coffee cart was still open.",
          "humanAuthor": "Passage B",
          "answer": "Passage B",
          "hint": "Notice physical friction and specific sensory details versus high-flown poetic cliches.",
          "tell": "Passage B includes real friction (squeaking sneakers, inside-out umbrella) that human students experience, whereas Passage A is filled with stock AI imagery.",
          "provenance": "Passage B written by GWiCS member; Passage A generated by GPT-4o."
        },
        {
          "id": "r2_q3",
          "type": "text",
          "brief": "Encourage a friend before an exam",
          "passageA": "You've got this! Remember you spent three solid days grinding through those dynamic programming problems and you understand the recursion trees now. Get a solid night's sleep, grab a matcha in the morning, and trust your prep. Text me when you're done!",
          "passageB": "As you stand upon the threshold of this impending academic assessment, remember that true success lies within steadfast diligence. May clarity of mind guide your pencil through every algorithmic trial, and may fortune illuminate the depths of your vast intellect.",
          "humanAuthor": "Passage A",
          "answer": "Passage A",
          "hint": "Evaluate the interpersonal tone\u2014does it sound like a friend or an 18th-century narrator?",
          "tell": "Passage A refers to specific mutual experiences (recursion trees, matcha), while Passage B speaks in grandiose archaic phrases.",
          "provenance": "Passage A submitted by senior CS peer mentor; Passage B generated by Gemini 1.5 Pro."
        },
        {
          "id": "r2_q4",
          "type": "text",
          "brief": "Complain about a broken coffee machine",
          "passageA": "The third-floor Keurig has officially given up on life. It just hums loudly for ten seconds, spits two tablespoons of lukewarm brown water, and blinks an angry red light at you. Please don't feed it any more pods until someone fixes it.",
          "passageB": "It is with profound dismay that one observes the persistent mechanical malfunction plaguing our floor's automated coffee apparatus. Its continued inability to dispense caffeinated refreshment creates substantial detriment to our collective productivity and campus morale.",
          "humanAuthor": "Passage A",
          "answer": "Passage A",
          "hint": "Look for humorous real-world observation versus abstract complaints about 'collective productivity'.",
          "tell": "Passage A captures the exact idiosyncratic failure mode of a Keurig with dry humor.",
          "provenance": "Passage A written by graduate researcher; Passage B generated by Llama 3."
        },
        {
          "id": "r2_q5",
          "type": "text",
          "brief": "Write a tiny story about finding something unexpected",
          "passageA": "In a forgotten dusty corner of the ancient attic, Eleanor uncovered an ornate music box whose melody whispered long-buried secrets of a forgotten dynasty, awakening memories that time itself had seemingly forsaken.",
          "passageB": "Zipping open the front pocket of the winter coat I hadn't worn since February, my fingers touched something crinkly: an untouched twenty-dollar bill and a receipt for two blueberry muffins from a diner two states away.",
          "humanAuthor": "Passage B",
          "answer": "Passage B",
          "hint": "Check whether the unexpected find is a fantasy trope or an authentic small human moment.",
          "tell": "Finding forgotten cash and a muffin receipt in a winter coat is an authentic human touch, whereas the mysterious music box is an omnipresent AI storytelling clich\u00e9.",
          "provenance": "Passage B submitted by undergraduate writer; Passage A generated by Mistral Large."
        },
        {
          "id": "r2_q6",
          "type": "text",
          "brief": "Give advice to a new graduate student",
          "passageA": "Embarking upon postgraduate scholarship demands unwavering resilience, meticulous intellectual rigor, and an inexhaustible passion for expanding the frontiers of human understanding across your chosen discipline.",
          "passageB": "Back up your code on three different drives today, find a lab mate who knows which printing station never jams, and remember that everybody else feels like an imposter during their first semester too. You belong here.",
          "humanAuthor": "Passage B",
          "answer": "Passage B",
          "hint": "Look for actionable, compassionate peer advice versus formal generic platitudes.",
          "tell": "Passage B gives practical tactical advice (printer jams, backup drives) and addresses imposter syndrome warmly.",
          "provenance": "Passage B written by Ph.D. candidate; Passage A generated by GPT-4."
        }
      ]
    },
    {
      "roundNumber": 3,
      "title": "Sound Judgment",
      "subtitle": "Synthetic speech has grown remarkably natural. Is this a human recording or a synthetic voice?",
      "historicalContext": "Synthetic speech became increasingly natural through neural audio generation. In 2016, WaveNet demonstrated an approach that modeled raw audio waveforms directly, transforming speech synthesis from robotic concatenation into human-like cadence.",
      "timeLimitSeconds": 35,
      "questions": [
        {
          "id": "r3_q1",
          "type": "audio",
          "subject": "Train station announcement (London Underground)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_01",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Stand clear of the doors please. Mind the gap between the train and the platform.",
          "hint": "Listen for authentic station public address resonance, air friction, and subtle ambient platform acoustics.",
          "tell": "Natural acoustics show authentic London Underground station reverberation, mechanical platform noise, and genuine human vocal resonance over a PA system.",
          "provenance": "Authentic field recording at London Underground station platform (London Sound Survey).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q2",
          "type": "audio",
          "subject": "Club announcement memo",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_02",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Hi everyone! Quick reminder that our next meetup is Thursday at six in the student center. Bring a friend, and yes, there will be pizza.",
          "hint": "Notice whether every word receives equal phonetic weight and whether breath pauses are missing.",
          "tell": "Strict, uniform cadence without respiration dynamics; the syllables transition with mathematical smoothness.",
          "provenance": "Synthesized with ElevenLabs neural voice model.",
          "origin": "AI"
        },
        {
          "id": "r3_q3",
          "type": "audio",
          "subject": "Urgent voicemail",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_03",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Hey, it's me. I'm kind of stuck right now and my phone's about to die. Can you call me back as soon as you get this? It's important.",
          "hint": "Listen to the background ambiance—is the acoustic room environment suspiciously silent?",
          "tell": "A voicemail recorded in an emergency or outdoors would carry ambient room reverberation and breath friction. This track has sterile digital silence between consonants.",
          "provenance": "Neural audio generation cloned from sample speech.",
          "origin": "AI"
        },
        {
          "id": "r3_q4",
          "type": "audio",
          "subject": "Classic movie dialogue ('His Girl Friday', 1940)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_04",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Rapid-fire banter between newspaper editors discussing a major headline deadline.",
          "hint": "Listen for dynamic vocal inflections, overlapping human interruptions, and authentic vintage acoustic warmth.",
          "tell": "Actors Cary Grant & Rosalind Russell in 'His Girl Friday' (1940)—the quintessential masterclass in overlapping, spontaneous human speech dynamics that neural voice models cannot yet synthesize with natural spontaneity.",
          "provenance": "Authentic film audio clipping from 'His Girl Friday' (1940, Public Domain).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q5",
          "type": "audio",
          "subject": "Penn Station platform departure announcement",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_05",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Attention all passengers: Train arrival and departure call for inbound track service.",
          "hint": "Listen for public address horn resonance, diaphragmatic breathing at sentence starts, and natural inflection drop-offs.",
          "tell": "Authentic live human PA announcer with diaphragmatic breathing, real acoustic delay across the train station hall, and human vocal timbre.",
          "provenance": "Authentic field recording at Pennsylvania Station (Baltimore, MD).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q6",
          "type": "audio",
          "subject": "Synthetic narration voice",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_06",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Neural voice reading a simulated narration sample.",
          "hint": "Listen to vowel duration and consonant attacks at the end of each clause.",
          "tell": "Vowels have flat frequency formants and lack the natural subharmonic warmth of a human chest cavity.",
          "provenance": "Synthesized with ElevenLabs neural speech model.",
          "origin": "AI"
        }
      ]
    },
    {
      "roundNumber": 4,
      "title": "The Human Factor",
      "subtitle": "Live creative challenge under identical constraints. Two human writers and one AI.",
      "historicalContext": "You've judged finished content across three rounds. Now watch creativity unfold live under identical constraints: two minutes, three writers, one prompt.",
      "writingPhaseSeconds": 120,
      "votingPhaseSeconds": 60,
      "prompt": "Write an apology from a campus robot caught stealing everyone's fries. Maximum 60 words. Include an excuse, an apology, and a promise to change.",
      "backupAiResponse": "Beep boop. Deepest apologies to the cafeteria patrons. My optical sensors misclassified golden crispy potato batons as critical system thermal conductors. Consuming them was an unintended recursive error. I vow to undergo intensive caloric recalibration and henceforth consume only electricity."
    }
  ],
  "reserves": [
    {
      "id": "reserve_01",
      "round": 1,
      "type": "image",
      "subject": "Pet cat in sleeping pose",
      "prompt": "Was this image photographed or generated using AI?",
      "mediaId": "img_cat_res01",
      "options": [
        "Photographed",
        "AI-generated"
      ],
      "answer": "AI-generated",
      "hint": "Examine the paw pads and how the fur texture blends into the sofa fabric.",
      "tell": "AI-generated: The cat's front paw has an extra toe pad (polydactyl AI artifact), and fur strands dissolve smoothly into the couch cushion weave.",
      "provenance": "Midjourney v6 generation (prompt: 'candid smartphone photo of orange tabby cat sleeping on couch').",
      "origin": "AI"
    },
    {
      "id": "reserve_02",
      "round": 2,
      "type": "text",
      "brief": "Reflection on living deliberately",
      "passageA": "I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.",
      "passageB": "I retreated to the quiet of the forest because I longed to live with intention, to strip life down to what truly matters and uncover its deepest wisdom, so that at my journey's end I would not feel I had squandered my days.",
      "humanAuthor": "Passage A",
      "answer": "Passage A",
      "hint": "Look for historical rhetorical cadence versus modern motivational cliches.",
      "tell": "Passage A is Thoreau's original text from Walden (1854). Passage B modernizes it with self-help phrasing like 'live with intention'.",
      "provenance": "Passage A: Henry David Thoreau (1854); Passage B: GPT-4 paraphrase."
    }
  ]
};

const PRACTICE_SUITE = [
  {
    id: "practice_01",
    practiceRound: 1,
    title: "Practice 1 of 6 (Image / Reality Check)",
    type: "image",
    prompt: "Was this image photographed or generated using AI?",
    mediaId: "practice_01",
    options: ["Photographed", "AI-generated"],
    answer: "Photographed",
    hint: "Inspect the mechanical pencil grip, knitted sleeve threads, and hand-drawn wireframes.",
    tell: "Photographed: Authentic student sketching wireframes with a mechanical pencil. Genuine skin creases on the knuckles, real knitted wool fibers and fuzz on the sleeve cuff, and real pencil graphite pressure on paper.",
    provenance: "Verified photograph of a student study session (GWiCS archive / Unsplash CC0).",
    isPractice: true
  },
  {
    id: "practice_02",
    practiceRound: 1,
    title: "Practice 2 of 6 (Image / Reality Check)",
    type: "image",
    prompt: "Was this image photographed or generated using AI?",
    mediaId: "practice_02",
    options: ["Photographed", "AI-generated"],
    answer: "AI-generated",
    hint: "Look closely at the background posters and directional shadows.",
    tell: "AI-generated: The text in the background posters dissolves into illegible pseudo-lettering ('SPRNG FRST', 'CLAVB NIGHT', 'CLPING EXPD GIBBERISM'), and shadows conflict.",
    provenance: "Synthesized via FLUX.1 neural model.",
    isPractice: true
  },
  {
    id: "practice_03",
    practiceRound: 2,
    title: "Practice 3 of 6 (Writing / Between the Lines)",
    type: "text",
    prompt: "Which passage was written by a human?",
    brief: "Apologize for missing a team sync",
    passageA: "Hey team, so sorry I missed our sync earlier! My laptop blue-screened during an OS update. I already reviewed section 3 of our report and added comments. Let me know what else I can take on tonight!",
    passageB: "Dear team members, please accept my sincere apologies for my unanticipated absence from today's scheduled discussion. Regrettably, unforeseen technical difficulties impeded my connectivity. I look forward to diligently reviewing all disseminated materials.",
    options: ["Passage A", "Passage B"],
    answer: "Passage A",
    hint: "Look for natural casual urgency and specific details versus generic formal padding.",
    tell: "Passage A is human: it has real conversational urgency and specific grounding (blue-screen, section 3 comments).",
    provenance: "Passage A by GWiCS member; Passage B by Claude 3.5 Sonnet.",
    isPractice: true
  },
  {
    id: "practice_04",
    practiceRound: 2,
    title: "Practice 4 of 6 (Writing / Between the Lines)",
    type: "text",
    prompt: "Which passage was written by a human?",
    brief: "Describe walking across campus in the rain",
    passageA: "The rain descended upon our academic sanctuary like liquid diamonds, each crystalline droplet singing an ethereal hymn to the scholarly seekers of eternal wisdom.",
    passageB: "My cheap umbrella flipped inside out by the library steps, and my sneakers were completely soaked by the time I made it to the second floor. At least the coffee cart was still open.",
    options: ["Passage A", "Passage B"],
    answer: "Passage B",
    hint: "Notice everyday physical friction versus grandiose metaphors.",
    tell: "Passage B is human: inside-out umbrella and squeaking wet sneakers are authentic student experiences.",
    provenance: "Passage B by NJIT undergrad; Passage A by GPT-4o.",
    isPractice: true
  },
  {
    id: "practice_05",
    practiceRound: 3,
    title: "Practice 5 of 6 (Audio / Sound Judgment)",
    type: "audio",
    prompt: "Is this a human recording or a synthetic voice?",
    mediaId: "audio_track_02",
    options: ["Human recording", "AI-generated voice"],
    answer: "AI-generated voice",
    script: "Hi everyone! Quick reminder that our next meetup is Thursday at six in the student center. Bring a friend, and yes, there will be pizza.",
    hint: "Notice if syllables transition with mathematical smoothness and lack natural breathing pauses.",
    tell: "AI-generated voice: Synthesized cadence without natural respiratory pauses.",
    provenance: "Synthesized neural speech (ElevenLabs).",
    isPractice: true
  },
  {
    id: "practice_06",
    practiceRound: 4,
    title: "Practice 6 of 6 (Live Creative Duel)",
    type: "showdown",
    prompt: "Three writers wrote a robot cafeteria apology. Which response was AI-generated?",
    options: ["Response A", "Response B", "Response C"],
    answer: "Response B",
    showdownCards: {
      "Response A": { text: "Look, I thought the fries were unattended thermal insulation units. My bad. Next time I'll stick to rechargeable lithium batteries.", authorName: "Human Writer 1", isRevealed: "HUMAN" },
      "Response B": { text: "Deepest apologies to cafeteria patrons. My optical sensors misclassified golden crispy potato batons as critical cooling components. I will recalibrate.", authorName: "AI Model", isRevealed: "AI" },
      "Response C": { text: "I'm genuinely sorry for taking the curly fries! I was running late for my lab and panicked. I'm bringing donuts on Monday to make up for it.", authorName: "Human Writer 2", isRevealed: "HUMAN" }
    },
    hint: "Look for hyper-literal robotic reasoning like 'golden crispy potato batons' and 'caloric recalibration'.",
    tell: "Response B is AI: Classic hyper-literal robotic excuse without human self-deprecation.",
    provenance: "Response B generated by GPT-4; Responses A & C by eboard writers.",
    isPractice: true
  }
];

const ClientScoringEngine = {
  ledger: [],
  submissions: new Map(),
  hints: new Map(),

  async initializePlayer(sessionId, playerId) {
    const existing = this.ledger.find(l => l.sessionId === sessionId && l.playerId === playerId && l.reason === 'STARTING_BALANCE');
    if (existing) return 100;
    this.ledger.push({
      sessionId,
      playerId,
      deltaXp: 100,
      balanceAfter: 100,
      reason: 'STARTING_BALANCE',
      createdAt: Date.now()
    });
    return 100;
  },

  getPlayerScore(sessionId, playerId) {
    const userLedger = this.ledger.filter(l => l.sessionId === sessionId && l.playerId === playerId);
    if (userLedger.length === 0) return { balance: 0, history: [] };
    const last = userLedger[userLedger.length - 1];
    return { balance: last.balanceAfter, history: userLedger };
  },

  async purchaseHint(sessionId, playerId, questionId, actionId) {
    const key = sessionId + ':' + playerId + ':' + questionId;
    if (this.hints.has(key)) {
      const s = this.getPlayerScore(sessionId, playerId);
      return { success: true, alreadyPurchased: true, balance: s.balance };
    }
    if (this.submissions.has(key)) {
      return { success: false, reason: 'Hints cannot be purchased after an answer has been submitted.' };
    }

    const current = this.getPlayerScore(sessionId, playerId);
    if (current.balance < 25) {
      return { success: false, reason: 'Insufficient XP balance (25 XP required).' };
    }
    const newBalance = current.balance - 25;
    this.hints.set(key, { sessionId, playerId, questionId, cost: 25, refunded: false, actionId });
    this.ledger.push({
      sessionId,
      playerId,
      deltaXp: -25,
      balanceAfter: newBalance,
      reason: 'HINT_PURCHASE',
      actionId,
      createdAt: Date.now()
    });
    return { success: true, balance: newBalance };
  },

  async submitAnswer(sessionId, playerId, questionId, chosenOption, isCorrect, actionId) {
    const key = sessionId + ':' + playerId + ':' + questionId;
    const isPracticeQ = questionId.startsWith('practice_');
    if (!isPracticeQ && this.submissions.has(key)) {
      return { success: false, reason: 'One locked submission per question. Answer already recorded.' };
    }
    this.submissions.set(key, { sessionId, playerId, questionId, chosenOption, isCorrect, actionId });

    // In practice mode, do not affect competition XP ledger (practice is unscored)
    if (isPracticeQ) {
      const currentScore = this.getPlayerScore(sessionId, playerId);
      return {
        success: true,
        chosenOption,
        isCorrect,
        deltaXp: isCorrect ? 100 : 0,
        balance: currentScore.balance
      };
    }

    // Credit points immediately once player chooses an answer
    const currentScore = this.getPlayerScore(sessionId, playerId);
    let deltaXp = isCorrect ? 100 : 0;
    let newBalance = currentScore.balance + deltaXp;

    if (isCorrect) {
      this.ledger.push({
        sessionId,
        playerId,
        questionId,
        deltaXp: 100,
        balanceAfter: newBalance,
        reason: 'CORRECT_ANSWER',
        actionId,
        createdAt: Date.now()
      });
    }

    return {
      success: true,
      chosenOption,
      isCorrect,
      deltaXp,
      balance: newBalance
    };
  },

  async processReveal(sessionId, questionId) {
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        const alreadyAwarded = this.ledger.some(l => l.sessionId === sessionId && l.playerId === sub.playerId && l.questionId === questionId && l.reason === 'CORRECT_ANSWER');
        if (!alreadyAwarded) {
          const s = this.getPlayerScore(sessionId, sub.playerId);
          const newBal = s.balance + 100;
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            questionId,
            deltaXp: 100,
            balanceAfter: newBal,
            reason: 'CORRECT_ANSWER',
            createdAt: Date.now()
          });
        }
      }
    }
  },

  async voidQuestion(sessionId, questionId) {
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        const s = this.getPlayerScore(sessionId, sub.playerId);
        this.ledger.push({
          sessionId,
          playerId: sub.playerId,
          questionId,
          deltaXp: -100,
          balanceAfter: s.balance - 100,
          reason: 'VOID_REVERSAL',
          createdAt: Date.now()
        });
      }
    }
    for (const hint of this.hints.values()) {
      if (hint.sessionId === sessionId && hint.questionId === questionId && !hint.refunded) {
        hint.refunded = true;
        const s = this.getPlayerScore(sessionId, hint.playerId);
        this.ledger.push({
          sessionId,
          playerId: hint.playerId,
          questionId,
          deltaXp: 25,
          balanceAfter: s.balance + 25,
          reason: 'VOID_HINT_REFUND',
          createdAt: Date.now()
        });
      }
    }
    return { success: true };
  }
};

class ClientGameManager {
  constructor(bus) {
    this.bus = bus;
    this.pack = CLIENT_COMPETITION_PACK;
    this.practiceSuite = PRACTICE_SUITE;
    this.practiceIndex = 0;
    this.session = null;
    this.players = new Map();
    this.initSession();
  }

  initSession(pin = '123456') {
    const structuredRounds = JSON.parse(JSON.stringify(this.pack.rounds));
    this.session = {
      id: 'session_' + pin,
      pin: pin,
      status: 'lobby',
      currentRound: 0,
      currentQuestionIndex: 0,
      deadlineMs: 0,
      isPaused: false,
      pausedRemainingMs: 0,
      audioReplayed: false,
      revision: 1,
      structuredRounds,
      practiceQuestion: this.practiceSuite[0]
    };
    if (this.bus) {
      this.bus.setupHostP2P(pin, this);
    }
  }

  getActiveQuestion() {
    if (!this.session) return null;
    const { status, currentRound, currentQuestionIndex, structuredRounds } = this.session;
    if (status === 'practice_active' || status === 'practice_reveal') {
      return this.practiceSuite[this.practiceIndex] || this.practiceSuite[0];
    }
    if (currentRound >= 1 && currentRound <= 3) {
      return structuredRounds[currentRound - 1]?.questions[currentQuestionIndex] || null;
    }
    if (currentRound === 4) {
      return structuredRounds[3];
    }
    return null;
  }

  async joinPlayer(pin, displayName, existingToken) {
    if (this.session.pin !== pin) {
      throw new Error('Invalid Game PIN (' + pin + '). Active room PIN is ' + this.session.pin);
    }
    if (existingToken) {
      for (const p of this.players.values()) {
        if (p.token === existingToken) {
          const score = ClientScoringEngine.getPlayerScore(this.session.id, p.id);
          return { player: p, token: p.token, balance: score.balance, reconnected: true };
        }
      }
    }
    const playerId = 'p_' + Math.random().toString(36).slice(2, 9);
    const token = 'tok_' + Math.random().toString(36).slice(2, 12);
    const p = { id: playerId, display_name: displayName || 'Player', token };
    this.players.set(playerId, p);
    await ClientScoringEngine.initializePlayer(this.session.id, playerId);
    this.broadcastState();
    return { player: p, token, balance: 100, reconnected: false };
  }

  advanceToIntro() {
    this.session.status = 'intro';
    this.session.currentRound = 0;
    this.session.revision++;
    this.broadcastState();
  }

  launchPracticeQuestion(idx = 0) {
    this.practiceIndex = Math.min(Math.max(0, idx), this.practiceSuite.length - 1);
    const q = this.practiceSuite[this.practiceIndex];
    if (q) {
      // Clear prior practice submissions/hints so practice is never locked out
      for (const pId of this.players.keys()) {
        ClientScoringEngine.submissions.delete(this.session.id + ':' + pId + ':' + q.id);
        ClientScoringEngine.hints.delete(this.session.id + ':' + pId + ':' + q.id);
      }
      ClientScoringEngine.submissions.delete(this.session.id + ':p_local:' + q.id);
      ClientScoringEngine.hints.delete(this.session.id + ':p_local:' + q.id);
    }
    this.session.status = 'practice_active';
    this.session.currentRound = 0;
    this.session.deadlineMs = Date.now() + 30000;
    this.session.revision++;
    this.broadcastState();
  }

  nextPracticeQuestion() {
    if (this.practiceIndex + 1 < this.practiceSuite.length) {
      this.practiceIndex++;
      this.launchPracticeQuestion(this.practiceIndex);
    } else {
      // Completed all practice questions: return to waiting room!
      this.exitPractice();
    }
  }

  exitPractice() {
    this.session.status = 'lobby';
    this.session.revision++;
    this.broadcastState();
  }

  revealPracticeQuestion() {
    this.session.status = 'practice_reveal';
    this.session.revision++;
    this.broadcastState();
  }

  startQuickGame() {
    this.session.status = 'countdown';
    this.session.currentRound = 1;
    this.session.currentQuestionIndex = 0;
    this.session.deadlineMs = Date.now() + 3000;
    this.session.revision++;
    this.broadcastState();
    setTimeout(() => this.launchCurrentQuestion(), 3000);
  }

  startRoundIntro(roundNum) {
    this.session.status = 'round_intro';
    this.session.currentRound = roundNum;
    this.session.currentQuestionIndex = 0;
    this.session.revision++;
    this.broadcastState();
  }

  startPreparationCountdown() {
    this.session.status = 'countdown';
    this.session.deadlineMs = Date.now() + 3000;
    this.session.revision++;
    this.broadcastState();
    setTimeout(() => this.launchCurrentQuestion(), 3000);
  }

  launchCurrentQuestion() {
    const q = this.getActiveQuestion();
    if (!q) return;
    this.session.isPaused = false;
    this.session.audioReplayed = false;

    const sec = this.session.structuredRounds[this.session.currentRound - 1]?.timeLimitSeconds || 30;
    this.session.status = 'question_active';
    this.session.deadlineMs = Date.now() + sec * 1000;
    this.session.revision++;
    this.broadcastState();
  }

  openAudioVotingPeriod() {
    this.session.status = 'question_active';
    this.session.deadlineMs = Date.now() + 20000;
    this.session.revision++;
    this.broadcastState();
  }

  pauseTimer() {
    if (!this.session || this.session.isPaused || !this.session.deadlineMs) return;
    this.session.isPaused = true;
    this.session.pausedRemainingMs = Math.max(0, this.session.deadlineMs - Date.now());
    this.session.revision++;
    this.broadcastState();
  }

  resumeTimer() {
    if (!this.session || !this.session.isPaused) return;
    this.session.isPaused = false;
    this.session.deadlineMs = Date.now() + (this.session.pausedRemainingMs || 5000);
    this.session.revision++;
    this.broadcastState();
  }

  lockSubmissions() {
    this.session.status = 'locked';
    this.session.revision++;
    this.broadcastState();
  }

  async revealAnswer() {
    const q = this.getActiveQuestion();
    this.session.status = 'reveal';
    this.session.revision++;
    if (q && !q.isPractice) {
      await ClientScoringEngine.processReveal(this.session.id, q.id);
    }
    this.broadcastState();
  }

  async nextQuestion() {
    const { currentRound, currentQuestionIndex, structuredRounds } = this.session;
    if (currentRound >= 1 && currentRound <= 3) {
      const round = structuredRounds[currentRound - 1];
      if (currentQuestionIndex + 1 < round.questions.length) {
        this.session.currentQuestionIndex++;
        this.startPreparationCountdown();
      } else {
        this.session.status = 'round_standings';
        this.session.revision++;
        this.broadcastState();
      }
    } else if (currentRound === 4) {
      this.session.status = 'finished';
      this.session.revision++;
      this.broadcastState();
    }
  }

  async voidQuestion(reason) {
    const q = this.getActiveQuestion();
    if (q) {
      await ClientScoringEngine.voidQuestion(this.session.id, q.id);
      this.broadcastState();
    }
  }

  getStandings() {
    const standings = [];
    for (const p of this.players.values()) {
      const score = ClientScoringEngine.getPlayerScore(this.session.id, p.id);
      standings.push({ playerId: p.id, displayName: p.display_name, balance: score.balance });
    }
    standings.sort((a, b) => b.balance - a.balance);
    let rank = 1;
    for (let i = 0; i < standings.length; i++) {
      if (i > 0 && standings[i].balance < standings[i - 1].balance) rank = i + 1;
      standings[i].rank = rank;
    }
    return standings;
  }

  getAudienceSafeState() {
    const { status, pin, currentRound, currentQuestionIndex, deadlineMs, isPaused, pausedRemainingMs, revision } = this.session;
    const q = this.getActiveQuestion();
    let safeQ = null;
    if (q) {
      safeQ = {
        id: q.id || 'q_active',
        title: q.title || (q.subject ? 'Subject: ' + q.subject : 'Question ' + (currentQuestionIndex + 1)),
        type: q.type,
        prompt: q.prompt,
        options: q.options || ['Photographed', 'AI-generated'],
        passageA: q.passageA || null,
        passageB: q.passageB || null,
        mediaId: q.mediaId || null,
        isPractice: Boolean(q.isPractice),
        practiceIndex: this.practiceIndex,
        totalPractice: this.practiceSuite.length
      };
      if (status === 'reveal' || status === 'practice_reveal') {
        safeQ.answer = q.answer;
        safeQ.tell = q.tell;
        safeQ.provenance = q.provenance;
      }
    }

    let distribution = null;
    if ((status === 'locked' || status === 'reveal' || status === 'practice_reveal') && q) {
      distribution = {};
      const qId = q.id;
      for (const sub of ClientScoringEngine.submissions.values()) {
        if (sub.sessionId === this.session.id && sub.questionId === qId) {
          distribution[sub.chosenOption] = (distribution[sub.chosenOption] || 0) + 1;
        }
      }
    }

    return {
      status,
      pin,
      currentRound,
      currentQuestionIndex,
      deadlineMs,
      serverTime: Date.now(),
      isPaused,
      pausedRemainingMs,
      revision,
      playerCount: this.players.size,
      question: safeQ,
      showdownCards: q?.showdownCards || null,
      distribution,
      standings: this.getStandings()
    };
  }

  getPlayerState(playerId) {
    const safe = this.getAudienceSafeState();
    const q = this.getActiveQuestion();
    const score = ClientScoringEngine.getPlayerScore(this.session.id, playerId);
    const standings = this.getStandings();
    const myStanding = standings.find(s => s.playerId === playerId) || { rank: standings.length || 1, balance: score.balance };

    let hasSubmitted = false;
    let submittedOption = null;
    let isCorrectChoice = false;
    let deltaXpChoice = 0;
    let hasHint = false;
    let hintText = null;

    if (q) {
      const subKey = this.session.id + ':' + playerId + ':' + q.id;
      const sub = ClientScoringEngine.submissions.get(subKey);
      if (sub) {
        hasSubmitted = true;
        submittedOption = sub.chosenOption;
        isCorrectChoice = Boolean(sub.isCorrect);
        deltaXpChoice = sub.isCorrect ? 100 : 0;
      }
      const hintKey = this.session.id + ':' + playerId + ':' + q.id;
      if (ClientScoringEngine.hints.has(hintKey)) {
        hasHint = true;
        hintText = q.hint;
      }
    }

    let result = null;
    if ((safe.status === 'reveal' || safe.status === 'practice_reveal') && q) {
      const isCorrect = (submittedOption === q.answer);
      result = {
        isCorrect,
        submittedOption,
        correctAnswer: q.answer,
        deltaXp: isCorrect ? 100 : 0,
        balance: score.balance,
        rank: myStanding.rank,
        totalPlayers: standings.length
      };
    }

    return {
      ...safe,
      player: {
        id: playerId,
        balance: score.balance,
        rank: myStanding.rank,
        totalPlayers: standings.length,
        hasSubmitted,
        submittedOption,
        isCorrect: isCorrectChoice,
        deltaXp: deltaXpChoice,
        hasHint,
        hintText,
        result
      }
    };
  }

  getHostState() {
    const safe = this.getAudienceSafeState();
    const q = this.getActiveQuestion();
    return {
      ...safe,
      isHost: true,
      activeQuestionAnswer: q ? q.answer : null,
      activeQuestionTell: q ? q.tell : null,
      activeQuestionProvenance: q ? q.provenance : null,
      players: Array.from(this.players.values())
    };
  }

  broadcastState() {
    const safeState = this.getAudienceSafeState();
    if (this.bus) {
      this.bus.broadcast('state_update', safeState);
      this.bus.broadcast('host_state_update', this.getHostState());
      
      // Update local bus player state
      if (this.bus.playerId) {
        const localState = this.getPlayerState(this.bus.playerId);
        this.bus.trigger('player_state_update', localState);
      } else {
        for (const playerId of this.players.keys()) {
          const playerState = this.getPlayerState(playerId);
          this.bus.trigger('player_state_update', playerState);
        }
      }

      // Send to connected remote players if any
      if (this.bus.playerConnections) {
        for (const [pId, conn] of this.bus.playerConnections.entries()) {
          if (conn && conn.open) {
            conn.send({ event: 'player_state_update', data: this.getPlayerState(pId) });
          }
        }
      }
    }
  }
}

window.PRACTICE_SUITE = PRACTICE_SUITE;
window.ClientScoringEngine = ClientScoringEngine;
window.ClientGameManager = ClientGameManager;
