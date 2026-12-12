# 3dlimitanimation

A Claude Code skill for making short 9:16 blocky 3D story videos: an "In my town" mystery, a small-town setting, your own narrator recording and word-timed captions.

In Claude Code:

```text
/3dlimitanimation a town where the streetlights go out one house at a time
```

## What it needs

This skill sits on top of a separate engine skill, `maven-3d-v2` (a Three.js render engine). **The engine is not included in this repository**, so the skill will not run without it.

Also needed: Python (numpy, scipy, soundfile, pillow), Node.js with Playwright, FFmpeg and whisper.cpp. It has only been used on Windows.

## Install

Copy this folder to `~/.claude/skills/3dlimitanimation`, next to `~/.claude/skills/maven-3d-v2`.

To add a background song, put your own file at `assets/bg-music.mp3`. No music is included; use only music you have the rights to.

## Files

| File | What it does |
|---|---|
| `SKILL.md` | The workflow Claude follows |
| `scripts/new_video.py` | Starts a video project |
| `scripts/use_voice.py` | Times the captions to your recording |
| `scripts/cover.py` | Makes a cover image |
| `assets/town.js` | Small-town backdrop: shops, clock tower, houses, window views |
| `assets/story-starter.js` | First scene of a new project |
| `references/example-story.js` | A complete story's scene code |
