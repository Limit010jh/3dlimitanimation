---
name: 3dlimitanimation
description: Make blocky 3D animated story videos (9:16, English, "In my town" mystery style, small-town setting, a recorded narrator and an optional background song). Use whenever the user types 3dlimitanimation or "3d limit animation", asks for a new video, short or reel in this style, gives a story idea or a narrator mp3 for one, or says "make another video".
---

# 3dlimitanimation

A house style for short mystery stories. The user types an idea and gets a video. Text after the skill name is the idea or instruction.

## The look and sound

- Blocky avatars in an original style. No Roblox names, logos or UI, no copied characters.
- 1080x1920, 60 fps, English only (narration, captions, titles, hashtags).
- A small town behind the story: shops with signs, a clock tower, neighbours' houses, a painted street outside windows and doors (`web/town.js`).
- One strange town rule in the first sentence, shown on screen at once; the rule works two or three times; then it threatens someone the narrator loves; the ending changes what a planted clue meant.
- Keep the clue's colour off walls and props (a yellow boot clue means no yellow houses).
- Narrator: the user's own recording. Background song: `assets/bg-music.mp3` if the user added one, quiet under the voice. Remind them to check they have the rights to it before posting.
- A recorded voice reads about 4 words a second: 200 words is about 50 s, 260 words about 65 s. Aim for 60-65 s unless they ask for shorter.

## Steps

`PY` = a Python with numpy, scipy, soundfile and pillow, run with `-P`; `K = ~/.claude/skills/maven-3d-v2/scripts`; `L = ~/.claude/skills/3dlimitanimation/scripts`; `<videos>` = the folder where the user keeps video projects. The engine is the maven-3d-v2 skill; read its SKILL.md for the engine APIs.

1. **Script.** Offer the story in one line, write the full script, show it, and give the user the script as plain text to paste into their voice tool. Stop there until they send the recording, unless they ask you to pick the voice yourself (then Edge `en-US-AndrewNeural`, free). If they only ask to change the script, change the script and do not render.
2. **Project.** `$PY $L/new_video.py <videos>/<slug>`. Put the narration in `script.txt`, exactly what was recorded. Add names to `keepCaps` and `whisper_prompt` in `config.json`.
3. **Voice.** `$PY $L/use_voice.py <videos>/<slug> "<their mp3>"`. It times the words to the recording's pauses and prints each word with its start time. Run it again after any script or audio change.
4. **Scenes.** Edit `web/story.js`. `references/example-story.js` in this skill is a full story's scene code: copy its patterns (cast, `place`, `portrait`, `couch`, window and river sets, day pills, countdown). Key shots to words with `T(word, n)`; a wrong `n` gives negative shot lengths.
5. **Stills.** `$PY $K/build.py <proj> shots`, then look at `check/shots.jpg`: blocked faces, clue not readable, captions over eyes, camera inside props, town not visible. Fix and repeat.
6. **Sound.** Add effects to `cues.json` from files the user already has. Downloading new ones needs their permission. The mixer prints voice-vs-effects; keep the worst value at 9 dB or more (lower the music `lufs` if not).
7. **Render.** `$PY $K/build.py <proj> all` in the background (about 15 minutes per 50 s on integrated graphics). For a sound-only change use `final` instead of `all`: no re-render.
8. **Check.** Look at `check/final.jpg`, note loudness and length, and say the mix and captions still need a human listen. Cover: `$PY $L/cover.py <proj> <seconds> "WHOSE BOOT?"` (choose text that does not give away the twist).
9. **Deliver** the mp4 and cover, plus title, description and tags, and captions for the other platforms.

## Publishing

Publish or schedule only after the user says yes to that video, and report it published only once the platform confirms. Use the accounts the user has connected. Turn the AI label on where the platform asks for it, and confirm the "made for kids" setting with them. Record links in `<proj>/PUBLISHED.md`.

Ask before spending credits, buying anything or connecting accounts.
