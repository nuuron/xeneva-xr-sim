# Game and military HUDs: what to steal for small-FOV AR glasses

**Evidence tags:** **[S]** measured study, **[D]** developer or official statement, **[P]** player or critic opinion, **[I]** our inference. † = seen only as a search excerpt or abstract; the page itself was not opened. The "Our XR translation" column is all [I].

## Main findings

1. **"A compass strip beats a minimap" is not proven.** It suits glasses for layout reasons.
   - *Against:* In a four-experiment FPS study, a navigation line took 21.6 s per waypoint and a compass 56.4 s. Trials left incomplete were 2% against 42%. Minimaps were close to the line. [S] [Peacocke 2018](https://www.yorku.ca/mack/ec2018.html). That compass was an in-world object, not a top strip, so the test is indirect.
   - *Against:* Call of Duty (2019) swapped its minimap for a compass in beta, and the minimap was back by day three. [P]† [GameRevolution](https://www.gamerevolution.com/news/596775-modern-warfare-minimap-added-back-to-the-beta-after-fans-complain). The classic version returned in MW3. † [Dexerto](https://dexerto.com/call-of-duty/call-of-duty-confirms-classic-minimap-finally-returns-in-modern-warfare-3-2249968)
   - *For:* Critics say minimaps hold the eyes while the scenery goes unseen. [P]† [PopMatters](https://www.popmatters.com/153477-2495894835.html), [GamesRadar](https://gamesradar.com/get-rid-of-mini-maps-and-set-your-ps4-gaming-worlds-free). AC Origins and Far Cry 5 both dropped theirs. † [PC Gamer](https://www.pcgamer.com/far-cry-5-and-assassins-creed-origins-are-both-dumping-the-mini-map)
   - *Use:* the strip gives **bearing**, a world-locked path gives **route**, and a map appears **on request**.
2. **No single display style wins.** There, ammo worked best as a number on the gun, health as a number on the HUD, and navigation as a line in the world. [S]
3. **World-locked beats screen-locked, if registration is good.** A HUD meta-analysis found an advantage for conformal imagery. It also found a HUD cost when events were wholly unexpected (cognitive tunnelling). [S]† [Fadden, Wickens & Ververs](https://saemobilus.sae.org/content/2000-01-5542)
4. **Moving content to the edge does not cure distraction.** In a 20-person outdoor cycling study, headset notifications caused tunnelling wherever they were placed. [S]† (found through an AR-placement search; exact paper not confirmed)

## Element table

| Element | Loved | Rejected or criticised | Our XR translation |
|---|---|---|---|
| **Compass** | One line, eyes stay up. A God of War reviewer playing without a HUD turned it back on after getting lost [P]† [GameSpot](https://www.gamespot.com/articles/god-of-war-ps4s-immersive-mode-is-the-best-way-to-/1100-6458376/) | No height or distance; disorienting alone [P]† [GOG forum](https://gog.com/forum/general/minimap_or_smart_compass_which_do_you_prefer/page1) | Thin top strip, only while navigating or searching. At most 3 pips; distance and up/down mark on the active one |
| **Minimap** | Competitive players rely on it [P]†. Rotating version performed well; participants preferred the still one [S] | Eye magnet; costs area | Never persistent. Summoned map, dismissed on walking |
| **Waypoint / route** | In-world line was fastest [S]. Guiding wind came from a "no compass, no mini map" rule [D]† [TechRadar](https://www.techradar.com/news/ghost-of-tsushima-interview-nature-sprawls-in-ps4s-epic-samurai-swan-song) | Light pillar and HUD arrow significantly slower [S]. Distant markers fill the view when aiming [P]† [EA forum](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/objective-markers-on-hud-are-very-distracting/6776339) | Short ground line near turns. One marker, capped in size, shrinking as you look at it |
| **Racing line** | Teaches reference points [P]† | Becomes a "handicap" with use; too conservative [P]† [Forza forum](https://forums.forza.net/t/braking-line-only/85228) | "Braking only" model: guide at decision points, silent on straights |
| **Ammo / health → battery, timer** | Number on gun: reloads about 20% faster than number on HUD. Number at top: 76% escape against 46% for bar at top [S] | Blood splatter hampered players. Bars were *liked* but did worse [S] | Digits, not bars. Timer sits on its object (pan, door). Battery only when low |
| **Damage direction → urgent alert** | Overwatch scales the cue to severity [P]† [UX analysis](https://medium.com/@jasper.stephenson/a-ux-analysis-of-first-person-shooter-damage-indicators-59ac9d41caf8) | Full flash is vague (same source). Central indicator hid enemies [P]† [EA forum](https://forums.ea.com/discussions/battlefield-2042-general-discussion-en/new-ui-directional-damage-indicator-feedback/7096354) | Soft edge arc plus spatial sound. Two severities. Never fill the view |
| **Kill feed → messages** | Users want scale, opacity and position controls [P]† [EA forum](https://forums.ea.com/discussions/battlefield-6-general-discussion-en/general-feedback-for-battlefield-6/12861910) | Overlap and hard-to-read text [P]† [EA forum](https://forums.ea.com/discussions/battlefield-6-technical-issues-en/list-of-issues-with-the-game/12761695) | One visible, the rest as a count. Sender first, body on request |
| **Objective text → task, assistant** | Unrelated interruptions can be postponed [D]† [XAG 109](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) | God of War (2018) text unreadable from the couch [D]† [80.lv](https://80.lv/articles/a-deep-dive-into-god-of-war-ragnar-k-s-user-interface) | One line on change, then fade; recall by glance or voice |
| **Interaction prompt** | Alyx anticipates what you are reaching for [P]† [Road to VR](https://roadtovr.com/?p=223727) | No good evidence found on prompt clutter | One prompt, on the object in gaze and reach |
| **Radial menu** | Marking menus: 8 items to 2 levels, or 4 items to 4 levels, at under 10% error [S]† [Kurtenbach & Buxton](https://www-pt.autodesk.com/research/publications/the-limits-of-expert) | Death Stranding tool selection "a chore" [P]† [Game Developer](https://www.gamedeveloper.com/design/a-design-discussion-on-death-stranding) | 4 default, 8 hard cap, fixed positions so direction becomes habit |
| **Ping** | One input, meaning depends on target. Respawn tested for a month with muted mics and random names [D] [Game Developer](https://gamedeveloper.com/design/respawn-played-with-muted-mics-to-get-i-apex-legends-i-smart-comms-system-just-right) | No published spam limits found | Look + pinch = "this": ask, translate, navigate, capture, share. Expires by itself |
| **Scan pulse** | Death Stranding colours terrain by risk: blue, yellow, red [P]† [Reverse Shot](https://reverseshot.org/features/3379/kojima_death_stranding) | None found for the scan itself | User-triggered "what's here?" sweep that decays. Not always-on labels |
| **Wrist / hand UI** | Metro's watch holds the filter timer and compass [P]† [GMTK transcript](https://amara.org/subtitles/FRCN2F4ENtoc/en/1/download/Why%20Metro%20Exodus%20is%20so%20Immersive%20%20Game%20Makers%20Toolkit.en.vtt) | Arm menus slowest and least liked; hand, waist and spatial faster [S]† [GI 2020](https://www.eecs.ucf.edu/~jjl/pubs/GI2020-1.pdf). Alyx's watch-face health was too small, and players would not raise a hand under pressure [D]† (source page not confirmed) | Hand for deliberate controls (media, call). Never the only place for urgent information |

## Cross-cutting evidence

**Fade on idle.** God of War shipped per-element toggles and an Immersion Mode, and Ragnarök kept a dynamic HUD. † [GameRant](https://gamerant.com/god-of-war-ragnarok-dynamic-hud-disappear-immersion-combat-hogwarts-legacy-design/) Removing the HUD in an FPS raised immersion for *expert* players. [S] (abstract) [Iacovides 2015](https://eprints.whiterose.ac.uk/130581) So start with more help and strip it back as the user learns [I]. I found no study giving a best fade delay.

**Edge or centre.**
- On see-through displays, middle and bottom-centre notifications are noticed faster. Top and peripheral positions feel more comfortable, and middle-right was the best balance. [S]† (Chua et al., via [arXiv 2404.18357](https://arxiv.org/pdf/2404.18357))
- While walking, bottom-centre beat centre and top-right. [S]† [arXiv 2007.09207](https://arxiv.org/pdf/2007.09207)
- NASA work found tunnelling disappeared with symbology at least 8° from the path being tracked. [S]† [Foyle](https://human-factors.arc.nasa.gov/groups/HCSL/publications/Foyle_AvPsyc01.pdf), [Dowell](https://human-factors.arc.nasa.gov/groups/HCSL/publications/Dowell_HFES02.pdf)
- A 30° diagonal 16:9 display reaches only about 7° above or below centre. If the gaze target is centred, **the top edge is still inside that zone**, so hiding content matters more than placing it. [I]

**Off-screen indicators.** In head-mounted AR, Halo gave the lowest direction error and users preferred Wedge. [S] (abstract) [OFFIS](https://www.offis.de/offis/publikation/visualizing-out-of-view-objects-in-head-mounted-augmented-reality.html) EyeSee360, a map-like view, later beat both on direction error. [S]† [OFFIS](https://www.offis.de/offis/publikation/eyesee360-designing-a-visualization-technique-for-out-of-view-objects-in-head-mounted-augmented-reality.html) Use one edge wedge and keep the radar view for on-demand search. [I]

**Notification stacks.** I found no study or guideline setting a maximum count; "one visible plus a count" is our proposal. On duration, Xbox guidance asks for up to at least 10× the default, or user dismissal. [D]† [XAG 116](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/116)

**Diegetic UI.** Dead Space's UI lead wanted to "remove a wall of safety between the player and the game." [D] (page with embedded talk; **video not watched**) [Game Developer](https://gamedeveloper.com/design/video-designing-i-dead-space-i-s-immersive-user-interface) Massive was also "trying to remove the 2D UI entirely" from [The Division](https://gamedeveloper.com/design/stepping-beyond-the-shooter-developing-i-the-division-i-). [D] These are aims, not proof of usability.

## Real military displays

- **IVAS 1.0:** Soldiers hit fewer targets, more slowly, than with existing kit. Most reported at least one symptom, including eyestrain, nausea and tunnel vision. They also cited display quality and limited peripheral vision. [S, operational test, via press] [Task & Purpose](https://taskandpurpose.com/news/army-ivas-dote-2022-testing-assesssment.md). I found **no** source for soldiers blaming HUD clutter.
- **F-35 helmet:** Symbology and "green glow" were too bright for night carrier landings, hiding the ship's lights. [D/P]† [Military.com](https://www.military.com/dodbuzz/2016/12/21/f-35-helmet-blinds-pilots-night-flights?amp), [Defense News](https://www.defensenews.com/smr/hidden-troubles-f35/2019/06/12/amid-green-glow-concerns-another-issue-has-emerged-for-pilots-flying-the-f-35-at-night/). Lesson: dim far below "readable" at night, light few pixels, and offer an instant blackout. [I]
- **Flight path marker:** It shows where you are *going*, not where you point. Our version: a small heading mark on the route line, only when drifting. [I; no source on marker design found]

## Feature map [I]

| Feature | Pattern |
|---|---|
| Navigation | Strip for bearing, ground line at turns, map on request |
| Calls | Edge chip with caller name; two-way choice |
| Messages | One chip plus count |
| Timers | Digits on the object; edge wedge when it ends off-screen |
| Media | Hidden; 4-way hand radial |
| Translation | Caption near the speaker; only text allowed near centre |
| Assistant | Ping an object, then ask; answer in one line |
| Camera | Corner frame marks and a clear recording sign |

## Rules to adopt [I]

1. Idle means an empty display.
2. One primary item plus one edge cue at a time.
3. World-lock when tracking is confident; otherwise fall back to the strip.
4. Digits over bars.
5. Test preference *and* performance: players liked bars that served them worse.

## Gaps

- No usable sources found on Arma, GRAW/Future Soldier, Halo's radar, Titanfall's HUD or Population One's inventory. The Division's ECHO is likewise uncovered.
- GDC talks (Dead Space, The Division) were seen as listings only. The IVAS test report PDF, the full Iacovides paper and a Dead Space deep-dive refused access; the Foyle PDF timed out.
- No Reddit threads read; player evidence is mostly forum excerpts, which over-represent complaints.
- Peacocke used small samples of mostly regular gamers on a flat screen (20 to 24 people; the navigation test's count is unclear). Re-test on glasses.
