// public/js/client_engine.js
// Client-side Authoritative Game Engine & Score Ledger for GitHub Pages execution

const CLIENT_COMPETITION_PACK = {
  "id": "official_gwics_v1",
  "name": "BOT OR NOT? \u00b7 GWiCS Championship Pack",
  "version": "2.0.0",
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
    "answer": "Photographed",
    "hint": "Inspect the mechanical pencil grip, knitted sleeve threads, and hand-drawn wireframes.",
    "tell": "Photographed: Authentic student sketching wireframes with a mechanical pencil. Genuine skin creases on the knuckles, real knitted wool fibers and fuzz on the sleeve cuff, and real pencil graphite pressure on paper.",
    "provenance": "Verified photograph of a student study session (GWiCS archive / Unsplash CC0).",
    "isPractice": true
  },
  "rounds": [
    {
      "roundNumber": 1,
      "title": "Reality Check",
      "subtitle": "Twelve images. Can you identify their origin?",
      "historicalContext": "Computer-made images have a long history. In 1968, artist Harold Cohen began developing AARON at UC San Diego\u2014a program that autonomously generated visual artwork. Cohen explored how machine code could interact with physical artistic composition. Today, can you distinguish genuine camera captures from synthetic pixels across 12 challenges?",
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
          "tell": "Photographed: Genuine engineering study session\u2014the laptop screen shows a real textbook title ('Principles of Electric Machines'), open pages feature authentic mathematical formulas and circuit diagrams, and notes contain real handwriting.",
          "provenance": "Verified authentic photograph: 'A Student\u2019s Reading Table in a home' (Wikimedia Commons CC-BY-SA 4.0).",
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
          "provenance": "Verified authentic photograph: Universit\u00e4tsbibliothek Freiburg faceted glass facade (Wikimedia Commons CC-BY-SA 4.0).",
          "origin": "HUMAN"
        },
        {
          "id": "r1_q7",
          "subject": "Pet cat sleeping on sofa",
          "type": "image",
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
          "id": "r1_q8",
          "subject": "Student sketching design wireframes",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_sketch_08",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Examine the mechanical pencil grip pressure, knitted sleeve fibers, and hand-drawn wireframes.",
          "tell": "Photographed: Genuine mechanical pencil grip, realistic skin knuckles, authentic knit wool fuzz on the sleeve cuff, and real pencil pressure marks on paper.",
          "provenance": "Authentic student study session photograph (GWiCS archive / CC0).",
          "origin": "HUMAN"
        },
        {
          "id": "r1_q9",
          "subject": "Quad bulletin board with flyers",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_flyers_09",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Look closely at the bulletin board flyers and directional campus lighting.",
          "tell": "AI-generated: The posters dissolve into illegible AI pseudo-lettering ('SPRNG FRST', 'CLAVB NIGHT', 'CLPING EXPD GIBBERISM').",
          "provenance": "FLUX.1 neural model synthesis.",
          "origin": "AI"
        },
        {
          "id": "r1_q10",
          "subject": "Historic university library reading hall",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_library_10",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Inspect the architectural symmetry, brass lamp construction, and individual book spines along the balconies.",
          "tell": "Photographed: Authentic historic reading room at Karl-Franzens-Universit\u00e4t Graz with real book bindings, physical brass mushroom lamps, and genuine architectural ornamentation.",
          "provenance": "Verified photograph: Graz University Library Reading Room (Wikimedia Commons CC-BY-SA).",
          "origin": "HUMAN"
        },
        {
          "id": "r1_q11",
          "subject": "University cafeteria brunch plate",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_brunch_11",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Inspect the fork tines beside the napkin and the seed patterns on the sliced strawberries.",
          "tell": "AI-generated: The stainless steel fork has five uneven, merging tines that melt into the napkin shadow, and the strawberry seeds follow an unnaturally repeating mathematical grid.",
          "provenance": "Imagen 3 generation ('photorealistic university cafeteria brunch plate with avocado toast, eggs, strawberries, and fork').",
          "origin": "AI"
        },
        {
          "id": "r1_q12",
          "subject": "Campus green lawn and historic chapel",
          "type": "image",
          "prompt": "Was this image photographed or generated using AI?",
          "mediaId": "img_cornell_12",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Inspect the natural branch geometry of the bare trees, authentic backpack straps, and real grass mowing lines.",
          "tell": "Photographed: Natural organic branch bifurcation, authentic backpack seam stitching, and real lawn mowing patterns at Cornell University.",
          "provenance": "Verified photograph: Students on paths near lawn at Cornell University (Wikimedia Commons CC-BY-SA).",
          "origin": "HUMAN"
        }
      ]
    },
    {
      "roundNumber": 2,
      "title": "Between the Lines",
      "subtitle": "Words can suggest personality and intention. Which passage was written by a human?",
      "historicalContext": "In 1966, MIT's Joseph Weizenbaum created ELIZA, an early conversational program that convinced many humans it possessed empathy through simple pattern matching. In 1991, the Loebner Prize began formalizing annual Turing tests for text. In this round, can you detect genuine human expression\u2014from ancient sacred scriptures to heartfelt student notes\u2014against machine synthesis?",
      "timeLimitSeconds": 40,
      "questions": [
        {
          "id": "r2_q1",
          "type": "text",
          "brief": "Apologize for missing a group meeting",
          "passageA": "Hey team, I'm so sorry I couldn't make it to our sync earlier today. My laptop froze during an OS update and locked me out of Slack. I've already reviewed the shared Google doc and left comments on section 3. Let me know what else I can take on tonight!",
          "passageB": "Dear colleagues, please accept my sincere apologies for my unanticipated absence from our scheduled meeting today. Regrettably, unforeseen technical difficulties impeded my connectivity. I remain deeply committed to our collective objectives and look forward to diligently reviewing all disseminated notes at your earliest convenience.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Compare how each passage handles the specific situation, rather than judging grammar alone.",
          "tell": "Passage 1 has natural casual urgency, specific grounding (laptop freeze, section 3 comments), whereas Passage 2 uses overly formal generic padding.",
          "provenance": "Passage 1 written by NJIT eboard volunteer; Passage 2 generated by Claude 3.5 Sonnet."
        },
        {
          "id": "r2_q2",
          "type": "text",
          "brief": "Describe walking across campus in the rain",
          "passageA": "The rain descended upon the historic grounds like a liquid veil, transforming the campus pathways into shimmering mirrors of contemplative beauty. Each droplet danced gracefully across the asphalt, inviting scholarly reflections on the serene passage of time amid autumnal splendor.",
          "passageB": "Wind kept flipping my cheap umbrella inside out right outside the library. By the time I dashed into the CS building, my sneakers were completely soaked and squeaking down the hallway. At least the coffee cart was still open.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Notice physical friction and specific sensory details versus high-flown poetic cliches.",
          "tell": "Passage 2 includes real friction (squeaking sneakers, inside-out umbrella) that human students experience, whereas Passage 1 is filled with stock AI imagery.",
          "provenance": "Passage 2 written by GWiCS member; Passage 1 generated by GPT-4o."
        },
        {
          "id": "r2_q3",
          "type": "text",
          "brief": "Encourage a friend before an exam",
          "passageA": "You've got this! Remember you spent three solid days grinding through those dynamic programming problems and you understand the recursion trees now. Get a solid night's sleep, grab a matcha in the morning, and trust your prep. Text me when you're done!",
          "passageB": "As you stand upon the threshold of this impending academic assessment, remember that true success lies within steadfast diligence. May clarity of mind guide your pencil through every algorithmic trial, and may fortune illuminate the depths of your vast intellect.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Evaluate the interpersonal tone\u2014does it sound like a friend or an 18th-century narrator?",
          "tell": "Passage 1 refers to specific mutual experiences (recursion trees, matcha), while Passage 2 speaks in grandiose archaic phrases.",
          "provenance": "Passage 1 submitted by senior CS peer mentor; Passage 2 generated by Gemini 1.5 Pro."
        },
        {
          "id": "r2_q4",
          "type": "text",
          "brief": "Complain about a broken coffee machine",
          "passageA": "The third-floor Keurig has officially given up on life. It just hums loudly for ten seconds, spits two tablespoons of lukewarm brown water, and blinks an angry red light at you. Please don't feed it any more pods until someone fixes it.",
          "passageB": "It is with profound dismay that one observes the persistent mechanical malfunction plaguing our floor's automated coffee apparatus. Its continued inability to dispense caffeinated refreshment creates substantial detriment to our collective productivity and campus morale.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Look for humorous real-world observation versus abstract complaints about 'collective productivity'.",
          "tell": "Passage 1 captures the exact idiosyncratic failure mode of a Keurig with dry humor.",
          "provenance": "Passage 1 written by graduate researcher; Passage 2 generated by Llama 3."
        },
        {
          "id": "r2_q5",
          "type": "text",
          "brief": "Write a tiny story about finding something unexpected",
          "passageA": "In a forgotten dusty corner of the ancient attic, Eleanor uncovered an ornate music box whose melody whispered long-buried secrets of a forgotten dynasty, awakening memories that time itself had seemingly forsaken.",
          "passageB": "Zipping open the front pocket of the winter coat I hadn't worn since February, my fingers touched something crinkly: an untouched twenty-dollar bill and a receipt for two blueberry muffins from a diner two states away.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Check whether the unexpected find is a fantasy trope or an authentic small human moment.",
          "tell": "Finding forgotten cash and a muffin receipt in a winter coat is an authentic human touch, whereas the mysterious music box is an omnipresent AI storytelling clich\u00e9.",
          "provenance": "Passage 2 submitted by undergraduate writer; Passage 1 generated by Mistral Large."
        },
        {
          "id": "r2_q6",
          "type": "text",
          "brief": "Give advice to a new graduate student",
          "passageA": "Embarking upon postgraduate scholarship demands unwavering resilience, meticulous intellectual rigor, and an inexhaustible passion for expanding the frontiers of human understanding across your chosen discipline.",
          "passageB": "Back up your code on three different drives today, find a lab mate who knows which printing station never jams, and remember that everybody else feels like an imposter during their first semester too. You belong here.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Look for actionable, compassionate peer advice versus formal generic platitudes.",
          "tell": "Passage 2 gives practical tactical advice (printer jams, backup drives) and addresses imposter syndrome warmly.",
          "provenance": "Passage 2 written by Ph.D. candidate; Passage 1 generated by GPT-4."
        },
        {
          "id": "r2_q7",
          "type": "text",
          "brief": "Sacred scripture reflection on time and purpose",
          "passageA": "To every thing there is a season, and a time to every purpose under the heaven: A time to be born, and a time to die; a time to plant, and a time to pluck up that which is planted; A time to kill, and a time to heal; a time to break down, and a time to build up; A time to weep, and a time to laugh; a time to mourn, and a time to dance.",
          "passageB": "For all occurrences beneath the celestial vault, there exists a predetermined algorithmic allocation. An era is appointed for human inception, and an era for metabolic cessation; a period designated for agricultural investment, and a period for harvesting yield; moments allocated for grief, and moments scheduled for celebratory expression.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Notice authentic archaic poetic antithesis versus clinical analytical vocabulary ('metabolic cessation', 'algorithmic allocation').",
          "tell": "Passage 1 is the authentic sacred biblical scripture from Ecclesiastes 3:1-4 (King James translation, 1611). Passage 2 is an AI paraphrase using modern analytical clinical jargon.",
          "provenance": "Passage 1: Ecclesiastes 3:1-4; Passage 2: Generated by Claude 3.5 Sonnet."
        },
        {
          "id": "r2_q8",
          "type": "text",
          "brief": "Sacred scripture on duty and detachment from results",
          "passageA": "Optimal psychological productivity is realized when an agent directs maximum cognitive focus toward operational execution while remaining detached from subsequent outcome metrics. Fixating upon predictive rewards generates friction, whereas total detachment maintains behavioral equilibrium.",
          "passageB": "You have a right to your labor, but never to its fruits. Let not the fruits of action be your motive, nor let your attachment be to inaction. Be steadfast in your work, abandoning all attachment to success or failure.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Look for direct moral spiritual imperative versus corporate productivity jargon ('cognitive focus', 'behavioral equilibrium').",
          "tell": "Passage 2 is the authentic ancient verse from the Bhagavad Gita (2.47, Karma Yoga). Passage 1 converts timeless spiritual wisdom into modern corporate performance jargon.",
          "provenance": "Passage 2: Bhagavad Gita 2.47; Passage 1: Generated by GPT-4o."
        },
        {
          "id": "r2_q9",
          "type": "text",
          "brief": "Sacred scripture on the enduring nature of love",
          "passageA": "Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up, Doth not behave itself unseemly, seeketh not her own, is not easily provoked, thinketh no evil; Rejoiceth not in iniquity, but rejoiceth in the truth; Beareth all things, believeth all things, hopeth all things, endureth all things.",
          "passageB": "Affection demonstrates exceptional distress tolerance and benevolence. It abstains from competitive resentment and refuses egotistical self-promotion. It preserves emotional regulation under interpersonal stress, prioritizes collective utility over self-interest, and maintains consistent optimistic resilience through all adversity.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Listen to the archaic rhythmic parallelism versus contemporary clinical psychology terminology ('distress tolerance', 'emotional regulation').",
          "tell": "Passage 1 is the authentic scripture from 1 Corinthians 13:4-7. Passage 2 turns spiritual virtue into modern clinical therapy terminology.",
          "provenance": "Passage 1: 1 Corinthians 13:4-7; Passage 2: Generated by Gemini 1.5 Pro."
        },
        {
          "id": "r2_q10",
          "type": "text",
          "brief": "Sacred scripture of solace and guidance",
          "passageA": "The divine protector functions as my personal resource custodian; therefore, my foundational requirements are continuously satisfied. I am guided into fertile terrain beside tranquil aquatic basins, revitalizing my inner equilibrium and navigating ethical passageways under celestial auspices.",
          "passageB": "The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name's sake.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Look for pastoral biblical metaphor versus robotic logistics terminology ('resource custodian', 'aquatic basins').",
          "tell": "Passage 2 is the authentic text of Psalm 23:1-3. Passage 1 replaces timeless pastoral metaphors with sterile technical terminology.",
          "provenance": "Passage 2: Psalm 23:1-3 (KJV); Passage 1: Generated by Claude 3.5 Sonnet."
        },
        {
          "id": "r2_q11",
          "type": "text",
          "brief": "Ancient philosophical scripture on the nameless origin",
          "passageA": "The Dao that can be trodden is not the enduring and unchanging Dao. The name that can be named is not the enduring and unchanging name. Conceived of as having no name, it is the Originator of heaven and earth; conceived of as having a name, it is the Mother of all things.",
          "passageB": "Any philosophical framework capable of exhaustive linguistic codification cannot represent base-level reality. Definitional boundaries demarcate tangible entities, whereas the undefinable primordial substrate serves as the universal antecedent from which all emergent phenomena proliferate.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Compare poetic paradox ('the Mother of all things') with modern physics/computing buzzwords ('base-level reality', 'emergent phenomena').",
          "tell": "Passage 1 is the classical human translation of Chapter 1 of the Dao De Jing (Laozi). Passage 2 replaces Taoist mysticism with modern systems theory jargon.",
          "provenance": "Passage 1: Dao De Jing, Chapter 1; Passage 2: Generated by Mistral Large."
        },
        {
          "id": "r2_q12",
          "type": "text",
          "brief": "Student club election speech",
          "passageA": "Look, I'm not gonna promise free espresso machines because our club budget is sixty dollars. But I know how to book rooms without the door locking automatically at 9 PM, and I brought three boxes of donuts today. Vote for me if you want actual workshops that don't cancel at the last minute.",
          "passageB": "Distinguished members, I stand before you to articulate an inspiring vision of innovation, transformative synergy, and community empowerment. If entrusted with your vote, I pledge to curate inclusive technical summits and maximize our collective impact across the department.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Look for real relatable student realities (room booking issues, budget reality) versus generic campaign platitudes.",
          "tell": "Passage 1 is human: dry self-awareness, authentic $60 budget limit, and room locks. Passage 2 uses standard AI buzzwords ('transformative synergy', 'curate summits').",
          "provenance": "Passage 1 written by NJIT student candidate; Passage 2 generated by GPT-4."
        }
      ]
    },
    {
      "roundNumber": 3,
      "title": "Sound Judgment",
      "subtitle": "Twelve voice samples. Is this a human recording or a synthetic voice?",
      "historicalContext": "At the 1939 New York World's Fair, Bell Labs debuted 'The Voder', the first electronic speech synthesizer played like an organ. For decades, robotic concatenation dominated. In 2016, DeepMind's WaveNet transformed speech synthesis by modeling raw audio waveforms directly, introducing human-like cadence and breath. Can your ears tell the difference across 12 audio challenges?",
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
          "subject": "Club announcement memo (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_02",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Hi everyone! Quick reminder that our next meetup is Thursday at six in the student center. Bring a friend, and yes, there will be pizza.",
          "hint": "Notice if syllables transition with mathematical smoothness and lack natural chest resonance.",
          "tell": "AI neural speech model (JennyNeural): smooth pitch curves and uniform consonant attacks without natural diaphragmatic pressure.",
          "provenance": "Microsoft Azure Neural Voice model synthesis.",
          "origin": "AI"
        },
        {
          "id": "r3_q3",
          "type": "audio",
          "subject": "Urgent voicemail message (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_03",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Hey, it's me. I'm kind of stuck right now and my phone's about to die. Can you call me back as soon as you get this? It's important.",
          "hint": "Listen to the background ambiance\u2014is the acoustic room environment suspiciously silent?",
          "tell": "A voicemail recorded in an emergency would carry ambient room reverberation and breath friction. This track has sterile digital silence between consonants.",
          "provenance": "Neural audio generation (GuyNeural).",
          "origin": "AI"
        },
        {
          "id": "r3_q4",
          "type": "audio",
          "subject": "Classic screwball comedy dialogue banter (1940)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_04",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Rapid-fire banter between newspaper editors discussing a major headline deadline.",
          "hint": "Listen for dynamic vocal inflections, overlapping human interruptions, and authentic vintage acoustic warmth.",
          "tell": "Actors Cary Grant & Rosalind Russell in 'His Girl Friday' (1940)\u2014the quintessential masterclass in overlapping, spontaneous human speech dynamics that neural voice models cannot yet synthesize with natural spontaneity.",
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
          "subject": "Deep learning documentary narration (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_06",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Deep within neural network architectures, billions of weight parameters adjust during training, gradually learning to map complex patterns in human language.",
          "hint": "Listen to vowel duration and consonant attacks at the end of each clause.",
          "tell": "Neural speech model (AriaNeural): Pristine digital fidelity, but lacks micro-fluctuations in vocal cord jitter and room reflections.",
          "provenance": "Neural speech synthesis model (AriaNeural).",
          "origin": "AI"
        },
        {
          "id": "r3_q7",
          "type": "audio",
          "subject": "Presidential address to space agency (1986)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_07",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Remarks by the President to employees in the Oval Office.",
          "hint": "Listen for the physical acoustic resonance of the room, authentic tape hiss, and subtle speech pauses.",
          "tell": "Authentic historical human speech recording in the Oval Office with natural respiration cadence, room acoustics, and analog recording warm harmonics.",
          "provenance": "National Archives / White House Historical Audio (Public Domain).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q8",
          "type": "audio",
          "subject": "International airport gate announcement (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_08",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Good afternoon passengers. Flight 842 with service to London Heathrow is now ready for general boarding at Gate B22. Please have your boarding pass and passport ready.",
          "hint": "Listen to the British accent intonation\u2014does it lack the natural air pressure changes of a microphone gate speaker?",
          "tell": "Neural speech model (SoniaNeural): Flawless British RP diction, but the acoustic space has no PA horn distortion or terminal ambient noise.",
          "provenance": "Synthesized with SoniaNeural model.",
          "origin": "AI"
        },
        {
          "id": "r3_q9",
          "type": "audio",
          "subject": "Apollo 11 Lunar Landing radio transmission (1969)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_09",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Houston, Tranquility Base here. The Eagle has landed. Roger, Tranquility, we copy you on the ground.",
          "hint": "Listen for authentic VHF radio quindar beeps, analog noise floor, and real adrenaline in the vocal cords.",
          "tell": "Astronaut Neil Armstrong and Capcom Charlie Duke in the historic live transmission from the lunar surface. Authentic radio static, Quindar tones, and human tension.",
          "provenance": "NASA Historical Audio Archive (Public Domain).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q10",
          "type": "audio",
          "subject": "Technology podcast introduction (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_10",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Welcome back to another episode of the Data Spectrum podcast. Today we are diving into the mathematics of diffusion models and how noise schedules shape generative fidelity.",
          "hint": "Listen for natural vocal fry and throat clearing at sentence beginnings.",
          "tell": "Neural speech model (ChristopherNeural): Energetic and articulate, but syllables have mathematical periodicity without involuntary human vocal micro-tremors.",
          "provenance": "Synthesized with ChristopherNeural speech model.",
          "origin": "AI"
        },
        {
          "id": "r3_q11",
          "type": "audio",
          "subject": "Space Shuttle STS-7 cockpit voice communication (1983)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_11",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "Human recording",
          "script": "Cockpit crew radio banter during Space Shuttle orbital flight: 'That was definitely an E-ticket!'",
          "hint": "Listen for spontaneous laughter, headset microphone plosives, and cabin acoustic resonance.",
          "tell": "Astronaut Sally Ride and the STS-7 flight crew on Space Shuttle Challenger. Spontaneous human laughter, cockpit headset compression, and authentic emotional expression.",
          "provenance": "NASA Audio Archive (Public Domain).",
          "origin": "HUMAN"
        },
        {
          "id": "r3_q12",
          "type": "audio",
          "subject": "Morning radio weather forecast (Neural Speech)",
          "prompt": "Is this a human recording or a synthetic voice?",
          "mediaId": "audio_track_12",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "A slight chance of scattered rain showers early this morning, giving way to bright sunshine by midday with a brisk westerly wind of fifteen miles per hour.",
          "hint": "Listen to the tempo\u2014does the speaker maintain a perfectly constant pace without a single breath hesitation?",
          "tell": "Neural speech model (AvaNeural): Ultra-smooth conversational cadence, but sentence rhythm has zero breathing deceleration.",
          "provenance": "Synthesized with AvaNeural speech model.",
          "origin": "AI"
        }
      ]
    },
    {
      "roundNumber": 4,
      "title": "The Human Factor",
      "subtitle": "Live creative challenge. (Just for fun \u00b7 Unscored Finale)",
      "historicalContext": "You've analyzed images, dissected writing, and scrutinized voices across three scored rounds! The tournament championship rankings have been finalized at the end of Round 3. Now, welcome to our grand finale: a live creative duel under identical constraints: 120 seconds, one prompt, human imagination vs. machine synthesis. Type your best response right on your phone!",
      "writingPhaseSeconds": 120,
      "votingPhaseSeconds": 60,
      "isUnscored": true,
      "prompt": "Write an apology from a campus robot caught stealing everyone's fries. Maximum 60 words. Include an excuse, an apology, and a promise to change.",
      "backupAiResponse": "Beep boop. Deepest apologies to the cafeteria patrons. My optical sensors misclassified golden crispy potato batons as critical system thermal conductors. Consuming them was an unintended recursive error. I vow to undergo intensive caloric recalibration and henceforth consume only electricity."
    },
    {
      "roundNumber": 5,
      "title": "Sudden-Death Tiebreaker",
      "subtitle": "Five lightning questions. Correct = +100 XP \u00b7 First correct = +50 Bonus XP!",
      "historicalContext": "When points align at the top of the leaderboard, speed meets forensic precision. Welcome to the 5-question Sudden-Death Tiebreaker! Every correct judgment awards +100 XP, and the fastest player to submit the right answer earns an extra +50 Speed Bonus XP (+150 XP total). No hints allowed\u2014trust your instincts and strike first!",
      "timeLimitSeconds": 20,
      "isTiebreaker": true,
      "speedBonusXp": 50,
      "questions": [
        {
          "id": "tb_q1",
          "subject": "Sleeping tabby cat on sofa",
          "type": "image",
          "prompt": "\u26a1 TIEBREAKER 1/5: Was this image photographed or generated using AI?",
          "mediaId": "img_cat_res01",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "AI-generated",
          "hint": "Inspect the paw pads on the extended front paw closely.",
          "tell": "AI-generated: Look at the extended left paw\u2014it displays extra pink toe pads and extra partial digits along the inner wrist, a classic anatomical AI hallucination.",
          "provenance": "Synthesized neural image (Midjourney v6) with anatomical paw-pad tell.",
          "origin": "AI"
        },
        {
          "id": "tb_q2",
          "type": "text",
          "brief": "Reflection on living deliberately",
          "prompt": "\u26a1 TIEBREAKER 2/5: Which passage was written by a human?",
          "passageA": "I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.",
          "passageB": "I retreated to the quiet of the forest because I longed to live with intention, to strip life down to what truly matters and uncover its deepest wisdom, so that at my journey's end I would not feel I had squandered my days.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 1",
          "answer": "Passage 1",
          "hint": "Notice 19th-century rhetorical cadence versus modern motivational phrasing ('live with intention').",
          "tell": "Passage 1 is Henry David Thoreau's authentic prose from Walden (1854). Passage 2 modernizes the phrasing into typical AI self-help diction.",
          "provenance": "Passage 1: Henry David Thoreau (Walden, 1854); Passage 2: GPT-4 paraphrase."
        },
        {
          "id": "tb_q3",
          "type": "audio",
          "subject": "Sudden-death countdown announcement",
          "prompt": "\u26a1 TIEBREAKER 3/5: Is this a human recording or a synthetic voice?",
          "mediaId": "audio_tb_03",
          "options": [
            "Human recording",
            "AI-generated voice"
          ],
          "answer": "AI-generated voice",
          "script": "Sudden death round activated. Accuracy still comes first, but the fastest correct judgment takes the bonus points. Lock in your instinct now!",
          "hint": "Listen to the studio silence between words and uniform British cadence.",
          "tell": "AI-generated voice (RyanNeural): Crisp British diction with mathematically even rhythm and complete absence of physical microphone pop or room noise.",
          "provenance": "Neural speech synthesis (Microsoft Azure RyanNeural).",
          "origin": "AI"
        },
        {
          "id": "tb_q4",
          "subject": "Cappuccino with latte heart on wooden table",
          "type": "image",
          "prompt": "\u26a1 TIEBREAKER 4/5: Was this image photographed or generated using AI?",
          "mediaId": "img_tb_04",
          "options": [
            "Photographed",
            "AI-generated"
          ],
          "answer": "Photographed",
          "hint": "Examine the brushed metal reflection on the spoon and micro-bubbles in the crema.",
          "tell": "Photographed: Genuine macro shot showing authentic espresso micro-foam bubbles, natural anisotropic metal reflections on the spoon, and real porcelain rim wear.",
          "provenance": "Verified photograph: Cappuccino at Sightglass Coffee (Wikimedia Commons CC-BY).",
          "origin": "HUMAN"
        },
        {
          "id": "tb_q5",
          "type": "text",
          "brief": "Stoic reflection on character and inner calm",
          "prompt": "\u26a1 TIEBREAKER 5/5: Which passage was written by a human?",
          "passageA": "Discontinue unproductive theoretical debates regarding the optimal attributes of an ethical individual. Instead, operationalize those moral standards immediately in your daily behavioral output, recognizing that sustainable serenity originates internally.",
          "passageB": "Waste no more time arguing about what a good man should be. Be one. Look within. Within is the fountain of good, and it will ever bubble up, if thou wilt ever dig.",
          "options": [
            "Passage 1",
            "Passage 2"
          ],
          "humanAuthor": "Passage 2",
          "answer": "Passage 2",
          "hint": "Look for blunt, timeless aphoristic clarity versus corporate systems terminology ('operationalize', 'behavioral output').",
          "tell": "Passage 2 is Marcus Aurelius in Meditations (2nd century CE). Passage 1 translates Stoic directness into clinical corporate buzzwords.",
          "provenance": "Passage 2: Marcus Aurelius (Meditations); Passage 1: Generated by Claude 3.5 Sonnet."
        }
      ]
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
      "options": [
        "Passage 1",
        "Passage 2"
      ],
      "humanAuthor": "Passage 1",
      "answer": "Passage 1",
      "hint": "Look for historical rhetorical cadence versus modern motivational cliches.",
      "tell": "Passage 1 is Thoreau's original text from Walden (1854). Passage 2 modernizes it with self-help phrasing like 'live with intention'.",
      "provenance": "Passage 1: Henry David Thoreau (1854); Passage 2: GPT-4 paraphrase."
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
    passage1: "Hey team, so sorry I missed our sync earlier! My laptop blue-screened during an OS update. I already reviewed section 3 of our report and added comments. Let me know what else I can take on tonight!",
    passage2: "Dear team members, please accept my sincere apologies for my unanticipated absence from today's scheduled discussion. Regrettably, unforeseen technical difficulties impeded my connectivity. I look forward to diligently reviewing all disseminated materials.",
    options: ["Passage 1", "Passage 2"],
    answer: "Passage A",
    hint: "Look for natural casual urgency and specific details versus generic formal padding.",
    tell: "Passage 1 is human: it has real conversational urgency and specific grounding (blue-screen, section 3 comments).",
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
    passage1: "The rain descended upon our academic sanctuary like liquid diamonds, each crystalline droplet singing an ethereal hymn to the scholarly seekers of eternal wisdom.",
    passage2: "My cheap umbrella flipped inside out by the library steps, and my sneakers were completely soaked by the time I made it to the second floor. At least the coffee cart was still open.",
    options: ["Passage 1", "Passage 2"],
    answer: "Passage B",
    hint: "Notice everyday physical friction versus grandiose metaphors.",
    tell: "Passage 2 is human: inside-out umbrella and squeaking wet sneakers are authentic student experiences.",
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

  async submitAnswer(sessionId, playerId, questionId, chosenOption, isCorrect, actionId, isUnscored = false, isTiebreaker = false, speedBonusXp = 50) {
    const key = sessionId + ':' + playerId + ':' + questionId;
    const isPracticeQ = questionId.startsWith('practice_');
    if (!isPracticeQ && this.submissions.has(key)) {
      return { success: false, reason: 'One locked submission per question. Answer already recorded.' };
    }

    let isFirstCorrect = false;
    let earnedBonusXp = 0;

    if (!isPracticeQ && !isUnscored && isTiebreaker && isCorrect) {
      let alreadyClaimed = false;
      for (const s of this.submissions.values()) {
        if (s.sessionId === sessionId && s.questionId === questionId && s.isFirstCorrect) {
          alreadyClaimed = true;
          break;
        }
      }
      if (!alreadyClaimed) {
        isFirstCorrect = true;
        earnedBonusXp = speedBonusXp || 50;
      }
    }

    this.submissions.set(key, {
      sessionId,
      playerId,
      questionId,
      chosenOption,
      isCorrect,
      isFirstCorrect,
      speedBonusXp: earnedBonusXp,
      submittedAt: Date.now(),
      actionId
    });

    // In practice mode or unscored rounds (like Round 4 fun showdown), do not affect competition XP ledger
    if (isPracticeQ || isUnscored) {
      const currentScore = this.getPlayerScore(sessionId, playerId);
      return {
        success: true,
        chosenOption,
        isCorrect,
        deltaXp: 0,
        isFirstCorrect: false,
        speedBonusXp: 0,
        balance: currentScore.balance,
        isUnscored: true
      };
    }

    // Credit points immediately once player chooses an answer
    const currentScore = this.getPlayerScore(sessionId, playerId);
    const baseDelta = isCorrect ? 100 : 0;
    const deltaXp = baseDelta + earnedBonusXp;
    let newBalance = currentScore.balance;

    if (isCorrect) {
      newBalance += 100;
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

      if (isFirstCorrect && earnedBonusXp > 0) {
        newBalance += earnedBonusXp;
        this.ledger.push({
          sessionId,
          playerId,
          questionId,
          deltaXp: earnedBonusXp,
          balanceAfter: newBalance,
          reason: 'TIEBREAKER_SPEED_BONUS',
          actionId,
          createdAt: Date.now()
        });
      }
    }

    return {
      success: true,
      chosenOption,
      isCorrect,
      isFirstCorrect,
      speedBonusXp: earnedBonusXp,
      deltaXp,
      balance: newBalance
    };
  },

  async processReveal(sessionId, questionId, isTiebreaker = false, speedBonusXp = 50) {
    let firstCorrectSub = null;
    for (const sub of this.submissions.values()) {
      if (sub.sessionId === sessionId && sub.questionId === questionId && sub.isCorrect) {
        if (!firstCorrectSub) firstCorrectSub = sub;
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

    if (isTiebreaker && firstCorrectSub && speedBonusXp > 0) {
      firstCorrectSub.isFirstCorrect = true;
      firstCorrectSub.speedBonusXp = speedBonusXp;
      const bonusAwarded = this.ledger.some(l => l.sessionId === sessionId && l.questionId === questionId && l.reason === 'TIEBREAKER_SPEED_BONUS');
      if (!bonusAwarded) {
        const s = this.getPlayerScore(sessionId, firstCorrectSub.playerId);
        this.ledger.push({
          sessionId,
          playerId: firstCorrectSub.playerId,
          questionId,
          deltaXp: speedBonusXp,
          balanceAfter: s.balance + speedBonusXp,
          reason: 'TIEBREAKER_SPEED_BONUS',
          createdAt: Date.now()
        });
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
        if (sub.isFirstCorrect && sub.speedBonusXp > 0) {
          const s2 = this.getPlayerScore(sessionId, sub.playerId);
          this.ledger.push({
            sessionId,
            playerId: sub.playerId,
            questionId,
            deltaXp: -sub.speedBonusXp,
            balanceAfter: s2.balance - sub.speedBonusXp,
            reason: 'VOID_REVERSAL',
            createdAt: Date.now()
          });
        }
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
    if ((currentRound >= 1 && currentRound <= 3) || currentRound === 5) {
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
    const roundObj = (this.session.currentRound >= 1 && this.session.currentRound <= 5)
      ? this.session.structuredRounds[this.session.currentRound - 1]
      : null;
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || this.session.currentRound === 5);

    this.session.status = 'reveal';
    this.session.revision++;
    if (q && !q.isPractice && !roundObj?.isUnscored) {
      await ClientScoringEngine.processReveal(
        this.session.id,
        q.id,
        isTiebreaker,
        roundObj?.speedBonusXp || 50
      );
    }
    this.broadcastState();
  }

  async nextQuestion() {
    const { currentRound, currentQuestionIndex, structuredRounds } = this.session;
    if ((currentRound >= 1 && currentRound <= 3) || currentRound === 5) {
      const round = structuredRounds[currentRound - 1];
      if (currentQuestionIndex + 1 < round.questions.length) {
        this.session.currentQuestionIndex++;
        this.startPreparationCountdown();
      } else {
        if (currentRound === 5) {
          this.session.status = 'finished';
          this.session.isFinalStandings = true;
        } else {
          this.session.status = 'round_standings';
          if (currentRound === 3) {
            this.session.isFinalStandings = true;
          }
        }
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
    const { status, pin, currentRound, currentQuestionIndex, deadlineMs, isPaused, pausedRemainingMs, revision, structuredRounds } = this.session;
    const roundObj = (currentRound >= 1 && currentRound <= 5) ? structuredRounds[currentRound - 1] : null;
    const q = this.getActiveQuestion();
    const isUnscored = Boolean(q?.isUnscored || roundObj?.isUnscored || currentRound === 4);
    const isTiebreaker = Boolean(roundObj?.isTiebreaker || currentRound === 5);
    const speedBonusXp = isTiebreaker ? (roundObj?.speedBonusXp || 50) : 0;

    let speedBonusWinner = null;
    if (isTiebreaker && status === 'reveal' && q) {
      for (const sub of ClientScoringEngine.submissions.values()) {
        if (sub.sessionId === this.session.id && sub.questionId === q.id && sub.isFirstCorrect) {
          const pObj = this.players.get(sub.playerId);
          speedBonusWinner = {
            playerId: sub.playerId,
            displayName: pObj ? pObj.display_name : 'Fastest Player',
            bonusXp: sub.speedBonusXp || speedBonusXp
          };
          break;
        }
      }
    }

    let safeQ = null;
    if (q) {
      safeQ = {
        id: q.id || 'q_active',
        title: q.title || (q.subject ? 'Subject: ' + q.subject : (q.brief ? 'Prompt: ' + q.brief : 'Question ' + (currentQuestionIndex + 1))),
        type: q.type || (currentRound === 4 ? 'showdown' : 'image'),
        prompt: q.prompt,
        options: q.options || ['Photographed', 'AI-generated'],
        passage1: q.passage1 || q.passageA || null,
        passage2: q.passage2 || q.passageB || null,
        passageA: q.passage1 || q.passageA || null,
        passageB: q.passage2 || q.passageB || null,
        mediaId: q.mediaId || null,
        audioUrl: q.audioUrl || null,
        isPractice: Boolean(q.isPractice),
        practiceIndex: this.practiceIndex,
        totalPractice: this.practiceSuite.length,
        isUnscored: isUnscored,
        isTiebreaker: isTiebreaker,
        speedBonusXp: speedBonusXp
      };
      if (status === 'reveal' || status === 'practice_reveal') {
        safeQ.answer = q.answer;
        safeQ.tell = q.tell;
        safeQ.provenance = q.provenance;
        if (speedBonusWinner) {
          safeQ.speedBonusWinner = speedBonusWinner;
        }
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

    const defaultShowdownCards = {
      "Response A": { text: "Look, I thought the fries were unattended thermal insulation units. My bad. Next time I'll stick to rechargeable lithium batteries.", authorName: "Human Writer 1", isRevealed: "HUMAN" },
      "Response B": { text: (roundObj?.backupAiResponse || "Deepest apologies to cafeteria patrons. My optical sensors misclassified golden crispy potato batons as critical cooling components. I will recalibrate."), authorName: "AI Model", isRevealed: "AI" },
      "Response C": { text: "I'm genuinely sorry for taking the curly fries! I was running late for my lab and panicked. I'm bringing donuts on Monday to make up for it.", authorName: "Human Writer 2", isRevealed: "HUMAN" }
    };

    return {
      status,
      pin,
      currentRound,
      currentQuestionIndex,
      roundTitle: roundObj?.title || null,
      roundSubtitle: roundObj?.subtitle || null,
      roundLore: roundObj?.historicalContext || null,
      isUnscored: isUnscored,
      isTiebreaker: isTiebreaker,
      speedBonusXp: speedBonusXp,
      speedBonusWinner: speedBonusWinner,
      questionNumber: currentQuestionIndex + 1,
      totalRoundQuestions: roundObj?.questions?.length || 0,
      isFinalStandings: Boolean(this.session.isFinalStandings),
      deadlineMs,
      serverTime: Date.now(),
      isPaused,
      pausedRemainingMs,
      revision,
      playerCount: this.players.size,
      question: safeQ,
      showdownCards: q?.showdownCards || (currentRound === 4 ? defaultShowdownCards : null),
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
    let isFirstCorrectChoice = false;
    let speedBonusEarnedChoice = 0;
    let deltaXpChoice = 0;
    let hasHint = false;
    let hintText = null;

    if (q) {
      const subKey = this.session.id + ':' + playerId + ':' + q.id;
      const sub = ClientScoringEngine.submissions.get(subKey);
      const isUnscored = Boolean(safe.isUnscored || q.isPractice);
      if (sub) {
        hasSubmitted = true;
        submittedOption = sub.chosenOption;
        isCorrectChoice = Boolean(sub.isCorrect);
        isFirstCorrectChoice = Boolean(sub.isFirstCorrect);
        speedBonusEarnedChoice = (!isUnscored && sub.isFirstCorrect) ? (sub.speedBonusXp || safe.speedBonusXp || 50) : 0;
        deltaXpChoice = (sub.isCorrect && !isUnscored) ? (100 + speedBonusEarnedChoice) : 0;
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
      const isUnscored = Boolean(safe.isUnscored || q.isPractice);
      const speedBonusEarned = Boolean(!isUnscored && safe.isTiebreaker && isCorrect && isFirstCorrectChoice);
      const speedBonusXp = speedBonusEarned ? (speedBonusEarnedChoice || safe.speedBonusXp || 50) : 0;
      result = {
        isCorrect,
        submittedOption,
        correctAnswer: q.answer,
        deltaXp: (isCorrect && !isUnscored) ? (100 + speedBonusXp) : 0,
        speedBonusEarned,
        speedBonusXp,
        speedBonusWinner: safe.speedBonusWinner || null,
        balance: score.balance,
        rank: myStanding.rank,
        totalPlayers: standings.length,
        isUnscored: isUnscored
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
        isFirstCorrect: isFirstCorrectChoice,
        speedBonusXp: speedBonusEarnedChoice,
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
