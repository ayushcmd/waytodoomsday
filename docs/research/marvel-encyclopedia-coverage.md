# Marvel Character Encyclopedia & Team Directory — Research Coverage Report

**Date of Verification:** 2026-12-04 (Batch 4; previous entries retain their individual review dates)  
**Scope:** Verified film portrayals across released Marvel cinematic continuities  
**Repository Branch:** `feat/encyclopedia-expansion-batch-4`  
**Related Issue:** #7 (Umbrella Feature Specification)

---

## 1. Editorial Policy & Evidence Standards

Every entry published in this encyclopedia foundation satisfies strict evidentiary criteria:
1. **Film-Grounded Canon Only:** All abilities, memberships, and narrative events are derived solely from released feature films. Comic-book continuity, animated series not linked to film universes, fan speculation, leaks, and rumors are excluded.
2. **Identity vs. Portrayal Segregation:** Shared character identities (e.g. Peter Parker, Charles Xavier, Logan / Wolverine, Wade Wilson, Reed Richards) are split into discrete portrayal records associated with their specific actor and continuity. Powers, relationships, and filmographies are never merged across variants.
3. **Formal Roster vs. Ally Designation:** Characters who fight alongside teams in major battles without formal membership (e.g., Doctor Strange and Black Panther in *Avengers: Infinity War* / *Endgame*, Thor with the Guardians of the Galaxy in *Love and Thunder*, Loki cooperating with the TVA) are classified as allies (`type: "ally"` or `"collaborator"`), preserving roster integrity.
4. **Spoiler-Concealed Narrative History:** Major plot resolutions, character outcomes, and deaths are separated into dedicated spoiler narratives with accessible user-activated reveal toggles (`aria-expanded`), keeping basic character profiles spoiler-safe by default.
5. **Verified Primary Sources:** Every portrayal includes film-specific evidence URLs and review timestamps. Prefer studio/production sources and credited film catalogs; clearly distinguish secondary sources from official evidence. Earlier records still require periodic source audits.
6. **Backward Compatibility:** All 5 original MCU character routes (`/character/iron-man`, `/character/thor`, `/character/captain-america`, `/character/spider-man`, `/character/star-lord`) and existing watch progression keys (`waytodoomsday:watched`) remain fully functional.

---

## 2. Representation Across Continuities

Following Content Expansion Batch 4 (adding **24 film-reviewed portrayals** to the **126** baseline), the dataset contains **150 verified character portrayals**, **123 identity families**, **137 actor portrait records** (96 with previously verified image metadata), and **17 verified teams/organizations** spanning **19 continuity/browse groupings**:

| Continuity ID | Cinematic Continuity Name | Designation | Portrayals | Teams & Organizations |
|---|---|---|---|---|
| `mcu` | Marvel Cinematic Universe | Earth-616 / Sacred Timeline | 65 | The Avengers, Guardians of the Galaxy, S.H.I.E.L.D., HYDRA, Dora Milaje, The Ravagers, Time Variance Authority (TVA), Thunderbolts* / New Avengers, The Eternals |
| `fox-xmen` | Fox X-Men Universe | Earth-10005 | 24 | The X-Men, Brotherhood of Mutants, X-Force |
| `sony-spiderverse` | Spider-Verse Animated | Multiverse Spider-Society | 8 | Spider-Society |
| `raimi-spiderman` | Sam Raimi Spider-Man Trilogy | Earth-96283 | 6 | — |
| `mcu-828` | Earth-828 (Fantastic Four: First Steps) | Earth-828 | 6 | Fantastic Four (Earth-828) |
| `story-fantastic-four` | Fantastic Four (2005 / 2007) | Earth-121698 | 5 | Fantastic Four |
| `trill-blade` | Blade Trilogy | Earth-26320 | 5 | — |
| `fox-daredevil` | Daredevil & Elektra (2003 / 2005) | Earth-701306 | 5 | — |
| `fox-fantastic-four-2015` | Fantastic Four (2015) | 2015 film continuity | 5 | Fantastic Four (2015) |
| `sony-ssu` | Sony's Spider-Man Universe | Sony Marvel film grouping | 4 | — |
| `sony-ghost-rider` | Ghost Rider Films (2007 / 2012) | Earth-121347 / Soft-Reboot | 4 | — |
| `webb-spiderman` | The Amazing Spider-Man Series | Earth-120703 | 3 | — |
| `mcu-838` | Earth-838 Alternate Reality | Earth-838 | 2 | The Illuminati |
| `punisher-2004` | The Punisher (2004) | Earth-58732 | 2 | — |
| `punisher-war-zone-2008` | Punisher: War Zone (2008) | Earth-20082 | 2 | — |
| `punisher-1989` | The Punisher (1989) | Earth-58627 | 1 | — |
| `void-unknown-origin` | The Void — origin unestablished | Origin reality not established | 1 | — |
| `sony-madame-web` | Madame Web (2024) | Standalone film continuity | 1 | — |
| `mcu-kang-exile` | Kang — Quantum Realm exile | Home reality unspecified | 1 | — |

**Total Published Portrayals:** 150  
**Total Verified Teams:** 17  

### Batch 2 Additions & Editorial Continuity Decisions
- **The Fantastic Four: First Steps (2025 — Earth-828, 6 Portrayals):**
  - Classified under dedicated alternate reality `mcu-828` (*Earth-828*) rather than Earth-616 (`mcu`), while linking `fantastic-four-first-steps` to the existing MCU watch-tracker anchor (`isMcu: true`).
  - Added dedicated team `fantastic-four-828` (*Fantastic Four (Earth-828)*) with Pedro Pascal (Reed Richards), Vanessa Kirby (Sue Storm), Joseph Quinn (Johnny Storm), Ebon Moss-Bachrach (Ben Grimm), plus antagonists/heralds Ralph Ineson (Galactus) and Julia Garner (Silver Surfer / Shalla-Bal).
- **Daredevil & Elektra (2003 / 2005 — Earth-701306, 5 Portrayals):**
  - Added Matt Murdock (Ben Affleck), Elektra Natchios (Jennifer Garner, including her *Deadpool & Wolverine* 2024 Void appearance), Wilson Fisk (Michael Clarke Duncan), Bullseye (Colin Farrell), and Stick (Terence Stamp). No artificial team page was created.
- **Ghost Rider (2007 / 2012 — `sony-ghost-rider`, 4 Portrayals):**
  - Added Johnny Blaze (Nicolas Cage, spanning 2007 and the 2012 soft-rebooted continuation *Spirit of Vengeance*), Blackheart (Wes Bentley), Mephistopheles (Peter Fonda), and Roxanne Simpson (Eva Mendes). Explicitly documented *Spirit of Vengeance* as a soft-reboot continuation rather than manufacturing a rigid single-continuity claim for supporting characters.
- **Punisher Film Continuities (1989 / 2004 / 2008, 5 Portrayals):**
  - Kept the three theatrical adaptations strictly separate: Thomas Jane (`punisher-2004`) + John Travolta (Howard Saint); Ray Stevenson (`punisher-war-zone-2008`) + Dominic West (Jigsaw); and Dolph Lundgren (`punisher-1989`).
- **Deferred Candidates:** Additional supporting characters from *The Fantastic Four: First Steps* (e.g., Harvey Elder / Mole Man, Rachel Rozman), *Blade II* / *Blade: Trinity* supporting cast, and *Fant4stic* (2015) are deferred to future batches to keep Batch 2 focused on primary verified leads and antagonists.


### Batch 3 additions and editorial decisions
- Published 31 additional released-film records, including all ten Eternals, the separate 2015 Fantastic Four and its Doom, Thunderbolts characters, original-trilogy Beast, Void Gambit, Wakandan/Talokan characters, film-specific Cassie and Joaquin, and Spider-Man film antagonists.
- 2015 Fantastic Four has its own universe and four-member team; Michael B. Jordan's Johnny Storm shares the existing actor portrait record for Killmonger, not the same fictional identity.
- Gambit's home reality is unestablished; the Void grouping is not an origin claim. Kelsey Grammer's Beast is restricted to the original-trilogy film pending separate review of later cameos; the 2023 alternate reality is not automatically merged.
- Cassie and Joaquin have film-specific debut records; television-only appearances and earlier Cassie actors are not attributed to the new actor. John Walker's film debut is distinct from television introduction. Bob is an associate, Taskmaster is not asserted to be a permanent New Avengers member; Thunderbolts* is the team's only currently recorded film appearance.
- Existing verified actor portrait metadata is reused where the actor identity is established. 10/31 new portrayals have a verified image path inherited from an existing actor or cast record. The other 21 use monograms pending authenticated TMDB refresh. No fabricated IDs or paths, no new image files.
- Remaining initial target: approximately 24 further portrayals, with Blade, additional Spider-Verse/Sony characters, MCU supporting heroes/villains and legacy film gaps prioritized. Coverage is not exhaustive. No unreleased-film cast claims were added.


### Batch 4 additions and launch review
- Added 24 film-specific portrayals: four Blade supporting characters, five animated Spider-Verse characters, three Sony film leads, six MCU-film characters and six Fox-era characters. The numerical initial target is now met, not an exhaustive census of Marvel films.
- Peter B. Parker and Spider-Man Noir are separate portrayals of the shared Peter Parker identity within the animated multiverse grouping. Sony's franchise grouping is not proof that Morbius, Venom and Kraven share one reality. Madame Web has a standalone grouping. Kang's home reality remains unspecified; only the Quantumania incarnation is recorded.
- Don Cheadle's Rhodes begins with Iron Man 2; Hugo Weaving's Red Skull is restricted to the 2011 film, without assigning later recast appearances to him. The Deadpool Colossus entry records Stefan Kapičić's voice performance, and 2006 Juggernaut is not conflated with the 2018 version. Laura's Logan appearance is documented separately from the later crossover pending origin review. Cable has no unsupported family connection to Cyclops; Wenwu is not merged with Trevor Slattery.
- Film-specific sources include Sony Pictures, D23/Disney, 20th Century, AFI and identified secondary credits/film summaries. Source links are evidence for this batch; not a blanket certification of every previous assertion or the complete film inventory.
- 96 of 137 actor records have previously verified image metadata; 41 portrayals lack verified image paths and use initials. No authenticated refresh was possible in this environment. Retain existing credential/license workflow and run a refresh before final launch if available.
- Numerical target complete; outstanding acceptance checks: full test/build and browser regression, existing source and spoiler audit, authenticated TMDB refresh, legacy-route/watch progress verification. Do not close #7 solely on count. Additional film portrayals (including earlier recasts and supporting characters) can remain future editorial expansions.

---

## 3. Multiverse Variant & Identity Segregation Rationale

### A. Professor Charles Xavier (Patrick Stewart)
- **Earth-10005 (`professor-x-patrick-stewart`):** Founder and leader of the Fox X-Men; experienced the events of *X-Men* (2000) through *Logan* (2017).
- **Earth-838 (`professor-x-earth-838`):** Co-leader of the Illuminati on Earth-838 in *Doctor Strange in the Multiverse of Madness* (2022); operates the hoverchair and mental telepathy defense against the Scarlet Witch. Distinct continuity, distinct team affiliations, distinct fate.

### B. Wolverine / Logan (Hugh Jackman)
- **Earth-10005 (`wolverine-hugh-jackman`):** Original Fox continuity Logan; veteran of the Weapon X program and core field leader of the Earth-10005 X-Men; sacrificed himself protecting Laura and mutant children in *Logan* (2017).
- **Alternate Timeline / Anchor Being Variant (`wolverine-alternate-variant`):** Introduced in *Deadpool & Wolverine* (2024); the "worst Wolverine" who let down his own universe's X-Men and subsequently co-anchors Earth-10005 alongside Wade Wilson. Not a member of Earth-10005's X-Men roster, preserving continuity accuracy while linked to the MCU film.

### C. Deadpool / Wade Wilson (Ryan Reynolds)
- **Weapon XI (`weapon-xi-wade-wilson`):** *X-Men Origins: Wolverine* (2009) portrayal; Stryker's genetically altered mutant killer with sewn mouth, teleportation, optic blasts, and arm-blades. Villain role.
- **Deadpool (`deadpool-ryan-reynolds`):** *Deadpool* (2016), *Deadpool 2* (2018), and *Deadpool & Wolverine* (2024) self-aware fourth-wall-breaking mercenary and anti-hero.

### D. 2014 Time Heist Variants (Gamora, Thanos, Nebula)
- **Gamora (`gamora` vs `gamora-2014-variant`):** Original Guardians Gamora died on Vormir in *Infinity War* (2018); the 2014 variant pulled into *Endgame* (2019) never joined the Guardians and instead became a Ravager (`ravagers-mcu`) in *Guardians Vol. 3* (2023).
- **Thanos (`thanos` vs `thanos-2014-variant`):** Sacred Timeline Thanos completed the Snap and was killed by Thor in *Endgame*'s opening; 2014 Thanos intercepted the Time Heist and was disintegrated by Tony Stark in the Battle of Earth.
- **Nebula (`nebula` vs `nebula-2014-variant`):** Redeemed 2023 Nebula survived the Blip and became a Guardian; loyalist 2014 Nebula infiltrated the Avengers Compound and was fatally shot by her future self in *Endgame*.

### E. Groot Lineage (Father vs. Son)
- **Original Groot (`groot`):** Founding Guardian who sacrificed himself on Xandar in *Guardians of the Galaxy* (2014).
- **Groot (Young / Son — `groot-young`):** Distinct individual (`groot-junior` identity) grown from a surviving twig, appearing from *Guardians Vol. 1*'s epilogue through *Vol. 3*.

### F. Mystique (Rebecca Romijn vs. Jennifer Lawrence)
- **Mystique (`mystique-rebecca-romijn`):** Original X-Men trilogy Brotherhood lieutenant (*X-Men* 2000 – *The Last Stand* 2006).
- **Mystique (Young — `mystique-jennifer-lawrence`):** Prequel-era shapeshifter who transitioned from the Brotherhood to field leader of the X-Men (*First Class* 2011 – *Dark Phoenix* 2019).

---

## 4. Verified Character Portrayal Inventory (150 Portrayals)

### A. Marvel Cinematic Universe — 65 Portrayals
1. **Iron Man** — Robert Downey Jr. (`iron-man`)
2. **Thor** — Chris Hemsworth (`thor`)
3. **Captain America** — Chris Evans (`captain-america`)
4. **Spider-Man** — Tom Holland (`spider-man`)
5. **Star-Lord** — Chris Pratt (`star-lord`)
6. **Wolverine (Worst Variant)** — Hugh Jackman (`wolverine-alternate-variant`)
7. **Doctor Strange** — Benedict Cumberbatch (`doctor-strange`)
8. **Black Widow** — Scarlett Johansson (`black-widow`)
9. **Hulk** — Mark Ruffalo (`hulk-bruce-banner`)
10. **Scarlet Witch** — Elizabeth Olsen (`scarlet-witch`)
11. **Hawkeye** — Jeremy Renner (`hawkeye`)
12. **Black Panther** — Chadwick Boseman (`black-panther`)
13. **Black Panther / Shuri** — Letitia Wright (`shuri`)
14. **Captain Marvel** — Brie Larson (`captain-marvel`)
15. **Ant-Man** — Paul Rudd (`ant-man`)
16. **Winter Soldier / Bucky** — Sebastian Stan (`winter-soldier`)
17. **Captain America / Falcon** — Anthony Mackie (`sam-wilson`)
18. **Loki** — Tom Hiddleston (`loki`)
19. **Nick Fury** — Samuel L. Jackson (`nick-fury`)
20. **Gamora** — Zoe Saldaña (`gamora`)
21. **Drax the Destroyer** — Dave Bautista (`drax`)
22. **Rocket Raccoon** — Bradley Cooper (Voice) (`rocket-raccoon`)
23. **Groot** — Vin Diesel (Voice) (`groot`)
24. **Nebula** — Karen Gillan (`nebula`)
25. **Mantis** — Pom Klementieff (`mantis`)
26. **Yondu Udonta** — Michael Rooker (`yondu-udonta`)
27. **Thanos** — Josh Brolin (`thanos`)
28. **Hela** — Cate Blanchett (`hela`)
29. **Erik Killmonger** — Michael B. Jordan (`killmonger`)
30. **Vulture** — Michael Keaton (`vulture-michael-keaton`)
31. **Mysterio** — Jake Gyllenhaal (`mysterio-jake-gyllenhaal`)
32. **Shang-Chi** — Simu Liu (`shang-chi`)
33. **Yelena Belova** — Florence Pugh (`yelena-belova`)
34. **Namor** — Tenoch Huerta Mejía (`namor`)
35. **Okoye** — Danai Gurira (`okoye`)
36. **Vision** — Paul Bettany (`vision`)
37. **Wong** — Benedict Wong (`wong`)
38. **Gamora (2014 Variant)** — Zoe Saldaña (`gamora-2014-variant`)
39. **Groot (Young / Son)** — Vin Diesel (Voice) (`groot-young`)
40. **Thanos (2014 Variant)** — Josh Brolin (`thanos-2014-variant`)
41. **Nebula (2014 Variant)** — Karen Gillan (`nebula-2014-variant`)
42. **Sersi** — Gemma Chan (`sersi-gemma-chan`)
43. **Ikaris** — Richard Madden (`ikaris-richard-madden`)
44. **Thena** — Angelina Jolie (`thena-angelina-jolie`)
45. **Ajak** — Salma Hayek (`ajak-salma-hayek`)
46. **Kingo** — Kumail Nanjiani (`kingo-kumail-nanjiani`)
47. **Sprite** — Lia McHugh (`sprite-lia-mchugh`)
48. **Phastos** — Brian Tyree Henry (`phastos-brian-tyree-henry`)
49. **Makkari** — Lauren Ridloff (`makkari-lauren-ridloff`)
50. **Druig** — Barry Keoghan (`druig-barry-keoghan`)
51. **Gilgamesh** — Don Lee (`gilgamesh-don-lee`)
52. **U.S. Agent** — Wyatt Russell (`us-agent-wyatt-russell`)
53. **Red Guardian** — David Harbour (`red-guardian-david-harbour`)
54. **Ghost** — Hannah John-Kamen (`ghost-hannah-john-kamen`)
55. **Bob Reynolds** — Lewis Pullman (`bob-reynolds-lewis-pullman`)
56. **Taskmaster** — Olga Kurylenko (`taskmaster-olga-kurylenko`)
57. **M'Baku** — Winston Duke (`mbaku-winston-duke`)
58. **Namora** — Mabel Cadena (`namora-mabel-cadena`)
59. **Cassie Lang (Quantumania)** — Kathryn Newton (`cassie-lang-kathryn-newton`)
60. **Falcon (Joaquin Torres)** — Danny Ramirez (`falcon-danny-ramirez`)
61. **War Machine** — Don Cheadle (`war-machine-don-cheadle`)
62. **Wasp** — Evangeline Lilly (`wasp-evangeline-lilly`)
63. **Ultron** — James Spader (Voice) (`ultron-james-spader`)
64. **Red Skull (2011)** — Hugo Weaving (`red-skull-hugo-weaving`)
65. **Xu Wenwu** — Tony Leung Chiu-wai (`wenwu-tony-leung`)

### B. Fox X-Men Universe — 24 Portrayals
66. **Wolverine** — Hugh Jackman (`wolverine-hugh-jackman`)
67. **Professor X** — Patrick Stewart (`professor-x-patrick-stewart`)
68. **Professor X (Young)** — James McAvoy (`professor-x-james-mcavoy`)
69. **Magneto** — Ian McKellen (`magneto-ian-mckellen`)
70. **Magneto (Young)** — Michael Fassbender (`magneto-michael-fassbender`)
71. **Deadpool** — Ryan Reynolds (`deadpool-ryan-reynolds`)
72. **Weapon XI / Wade Wilson** — Ryan Reynolds (`weapon-xi-wade-wilson`)
73. **Storm** — Halle Berry (`storm-halle-berry`)
74. **Jean Grey / Phoenix** — Famke Janssen (`jean-grey-famke-janssen`)
75. **Cyclops** — James Marsden (`cyclops-james-marsden`)
76. **Rogue** — Anna Paquin (`rogue-anna-paquin`)
77. **Nightcrawler** — Alan Cumming (`nightcrawler-alan-cumming`)
78. **Iceman** — Shawn Ashmore (`iceman-shawn-ashmore`)
79. **Beast (Young)** — Nicholas Hoult (`beast-nicholas-hoult`)
80. **Quicksilver** — Evan Peters (`quicksilver-evan-peters`)
81. **Mystique (Young)** — Jennifer Lawrence (`mystique-jennifer-lawrence`)
82. **Mystique** — Rebecca Romijn (`mystique-rebecca-romijn`)
83. **Beast (Original Trilogy)** — Kelsey Grammer (`beast-kelsey-grammer`)
84. **Apocalypse** — Oscar Isaac (`apocalypse-oscar-isaac`)
85. **Cable** — Josh Brolin (`cable-josh-brolin`)
86. **Domino** — Zazie Beetz (`domino-zazie-beetz`)
87. **Colossus (Deadpool films)** — Stefan Kapičić (Voice) (`colossus-stefan-kapicic`)
88. **Laura / X-23** — Dafne Keen (`laura-dafne-keen`)
89. **Juggernaut (2006)** — Vinnie Jones (`juggernaut-vinnie-jones`)

### C. Sam Raimi Spider-Man Trilogy — 6 Portrayals
90. **Spider-Man** — Tobey Maguire (`spider-man-tobey-maguire`)
91. **Green Goblin** — Willem Dafoe (`green-goblin-willem-dafoe`)
92. **Doctor Octopus** — Alfred Molina (`doctor-octopus-alfred-molina`)
93. **Sandman** — Thomas Haden Church (`sandman-thomas-haden-church`)
94. **Venom (Raimi)** — Topher Grace (`venom-topher-grace`)
95. **New Goblin** — James Franco (`new-goblin-james-franco`)

### D. The Amazing Spider-Man Series — 3 Portrayals
96. **Spider-Man** — Andrew Garfield (`spider-man-andrew-garfield`)
97. **Electro** — Jamie Foxx (`electro-jamie-foxx`)
98. **The Lizard** — Rhys Ifans (`lizard-rhys-ifans`)

### E. Spider-Verse Animated — 8 Portrayals
99. **Spider-Man** — Shameik Moore (Voice) (`miles-morales-spider-verse`)
100. **Spider-Gwen** — Hailee Steinfeld (Voice) (`spider-gwen-hailee-steinfeld`)
101. **Spider-Man 2099** — Oscar Isaac (Voice) (`spider-man-2099-oscar-isaac`)
102. **Spider-Punk** — Daniel Kaluuya (Voice) (`spider-punk-daniel-kaluuya`)
103. **Spider-Man India** — Karan Soni (Voice) (`spider-man-india-karan-soni`)
104. **Spider-Man (Peter B. Parker)** — Jake Johnson (Voice) (`spider-man-peter-b-parker`)
105. **The Spot** — Jason Schwartzman (Voice) (`spot-jason-schwartzman`)
106. **Spider-Man Noir** — Nicolas Cage (Voice) (`spider-man-noir-nicolas-cage`)

### F. Sony's Spider-Man Universe — 4 Portrayals
107. **Venom** — Tom Hardy (`venom-tom-hardy`)
108. **Carnage** — Woody Harrelson (`carnage-woody-harrelson`)
109. **Morbius** — Jared Leto (`morbius-jared-leto`)
110. **Kraven the Hunter** — Aaron Taylor-Johnson (`kraven-aaron-taylor-johnson`)

### G. Fantastic Four (2005 / 2007) — 5 Portrayals
111. **Mister Fantastic** — Ioan Gruffudd (`reed-richards-ioan-gruffudd`)
112. **Invisible Woman** — Jessica Alba (`invisible-woman-jessica-alba`)
113. **Human Torch** — Chris Evans (`human-torch-chris-evans`)
114. **The Thing** — Michael Chiklis (`the-thing-michael-chiklis`)
115. **Doctor Doom** — Julian McMahon (`doctor-doom-julian-mcmahon`)

### H. Earth-838 Alternate Reality — 2 Portrayals
116. **Professor X (Earth-838)** — Patrick Stewart (`professor-x-earth-838`)
117. **Mister Fantastic (Earth-838)** — John Krasinski (`reed-richards-earth-838`)

### I. Blade Trilogy — 5 Portrayals
118. **Blade** — Wesley Snipes (`blade-wesley-snipes`)
119. **Whistler** — Kris Kristofferson (`whistler-kris-kristofferson`)
120. **Deacon Frost** — Stephen Dorff (`deacon-frost-stephen-dorff`)
121. **Nomak** — Luke Goss (`nomak-luke-goss`)
122. **Hannibal King** — Ryan Reynolds (`hannibal-king-ryan-reynolds`)

### J. Earth-828 (Fantastic Four: First Steps) — 6 Portrayals
123. **Mister Fantastic (Earth-828)** — Pedro Pascal (`reed-richards-pedro-pascal`)
124. **Invisible Woman (Earth-828)** — Vanessa Kirby (`sue-storm-vanessa-kirby`)
125. **Human Torch (Earth-828)** — Joseph Quinn (`johnny-storm-joseph-quinn`)
126. **The Thing (Earth-828)** — Ebon Moss-Bachrach (`ben-grimm-ebon-moss-bachrach`)
127. **Galactus** — Ralph Ineson (`galactus-ralph-ineson`)
128. **Silver Surfer (Shalla-Bal)** — Julia Garner (`silver-surfer-shalla-bal`)

### K. Daredevil & Elektra (2003 / 2005) — 5 Portrayals
129. **Daredevil** — Ben Affleck (`daredevil-ben-affleck`)
130. **Elektra** — Jennifer Garner (`elektra-jennifer-garner`)
131. **Kingpin** — Michael Clarke Duncan (`kingpin-michael-clarke-duncan`)
132. **Bullseye** — Colin Farrell (`bullseye-colin-farrell`)
133. **Stick** — Terence Stamp (`stick-terence-stamp`)

### L. Ghost Rider Films (2007 / 2012) — 4 Portrayals
134. **Ghost Rider** — Nicolas Cage (`ghost-rider-nicolas-cage`)
135. **Blackheart** — Wes Bentley (`blackheart-wes-bentley`)
136. **Mephistopheles** — Peter Fonda (`mephistopheles-peter-fonda`)
137. **Roxanne Simpson** — Eva Mendes (`roxanne-simpson-eva-mendes`)

### M. The Punisher (2004) — 2 Portrayals
138. **The Punisher (2004)** — Thomas Jane (`punisher-thomas-jane`)
139. **Howard Saint** — John Travolta (`howard-saint-john-travolta`)

### N. Punisher: War Zone (2008) — 2 Portrayals
140. **The Punisher (War Zone)** — Ray Stevenson (`punisher-ray-stevenson`)
141. **Jigsaw** — Dominic West (`jigsaw-dominic-west`)

### O. The Punisher (1989) — 1 Portrayal
142. **The Punisher (1989)** — Dolph Lundgren (`punisher-dolph-lundgren`)

### P. Fantastic Four (2015) — 5 Portrayals
143. **Mister Fantastic (2015)** — Miles Teller (`reed-richards-miles-teller`)
144. **Invisible Woman (2015)** — Kate Mara (`sue-storm-kate-mara`)
145. **Human Torch (2015)** — Michael B. Jordan (`johnny-storm-michael-b-jordan`)
146. **The Thing (2015)** — Jamie Bell (`ben-grimm-jamie-bell`)
147. **Doctor Doom (2015)** — Toby Kebbell (`doctor-doom-toby-kebbell`)

### Q. The Void — origin unestablished — 1 Portrayal
148. **Gambit (Void)** — Channing Tatum (`gambit-channing-tatum`)

### R. Madame Web (2024) — 1 Portrayal
149. **Madame Web** — Dakota Johnson (`madame-web-dakota-johnson`)

### S. Kang — Quantum Realm exile — 1 Portrayal
150. **Kang the Conqueror** — Jonathan Majors (`kang-jonathan-majors`)

---

## 5. Verified Teams and Organizations (17 Groups)

1. **The Avengers** (`avengers-mcu`) — Team — Leader: Steve Rogers & Tony Stark
2. **Guardians of the Galaxy** (`guardians-of-the-galaxy-mcu`) — Team — Leader: Peter Quill
3. **The X-Men** (`x-men-fox`) — Team — Leader: Professor Charles Xavier
4. **Brotherhood of Mutants** (`brotherhood-of-mutants-fox`) — Faction — Leader: Erik Lehnsherr (Magneto)
5. **Fantastic Four** (`fantastic-four-story`) — Team — Leader: Reed Richards
6. **The Illuminati** (`illuminati-earth-838`) — Team — Leader: Charles Xavier & Reed Richards
7. **Spider-Society** (`spider-society`) — Organization — Leader: Miguel O'Hara
8. **X-Force** (`x-force-fox`) — Team — Leader: Wade Wilson (Deadpool)
9. **S.H.I.E.L.D.** (`shield-mcu`) — Organization — Leader: Nick Fury
10. **HYDRA** (`hydra-mcu`) — Organization — Leader: Red Skull / Alexander Pierce
11. **Dora Milaje** (`dora-milaje-mcu`) — Organization — Leader: General Okoye
12. **The Ravagers** (`ravagers-mcu`) — Faction — Leader: Yondu Udonta / Stakar Ogord
13. **Time Variance Authority (TVA)** (`tva-mcu`) — Organization — Leader: He Who Remains / B-15
14. **Thunderbolts* / New Avengers** (`thunderbolts-new-avengers-mcu`) — Team — No single formal leader recorded
15. **The Eternals** (`eternals-mcu`) — Team — Leader: Ajak / Sersi
16. **Fantastic Four (Earth-828)** (`fantastic-four-828`) — Team — Leader: Reed Richards (Mister Fantastic)

17. **Fantastic Four (2015)** (`fantastic-four-2015`) — Team — Leader: Reed Richards

---

## 6. Automated Data Validation Suite

All records are programmatically verified in `tests/encyclopedia.test.js`:
- Unique ID and slug enforcement across all 150 portrayals
- Existence of parent identity in `identities.json`
- Valid continuity reference in `universes.json`
- Valid film debut and appearance IDs in `films.json` / `movies.json`
- Verified team references in `teams.json`
- Strict separation between roster members (`getTeamMembers`) and affiliated allies (`getTeamAllies`)
- Accurate documentation count verification (preventing doc/data drift)
- Spoiler warning presence on characters with hidden narrative developments
- Preservation of legacy properties on the 5 original MCU character profiles

### Directory search and URL contract
The directory normalizes accented names and punctuation, matches search terms across public identity, actor, appearance, continuity and team fields, and supports film debut year (`debut=YYYY`). Team filtering retains existing all-affiliation behavior by default; use `membership=members` or `membership=allies` to distinguish members/former members from allies/collaborators. Existing `q`, `universe`, `team`, `role`, and `sort` parameters remain compatible. Invalid filter values fall back safely, unrelated query parameters and hashes are preserved, and Back/Forward restores the filters from the URL. New entries use the existing character and team routes and the same local Ask Marvel knowledge snapshot without changing watch-progress keys.

### Adding future reviewed content
Choose an existing identity family only if the underlying character matches; add a unique portrayal ID/slug and specific continuity or explicitly qualified browse grouping. Reference a released film in films.json, preserving existing MCU tracker IDs and non-MCU separation. Record actor-specific credits, source URLs and review dates; place major revelations behind spoiler controls and omit unknown details. Use explicit member/former-member/ally/collaborator types. Add one portrait mapping to the actor-keyed dataset, using null TMDB fields until authenticated verification; share existing actor records only after identity review. Update coverage counts and inventory, run the existing tests and production build, inspect the preview and preserve the five legacy slugs. Games should use canonical portrayal IDs but maintain separately reviewed clues.
