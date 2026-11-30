# Project Page Transition & Swap Logic

This documents how project switching works on `/project` after the Rentique transition fix.

## Files involved
- `src/components/Projects/Project.js`
- `src/components/Projects/Compiler.js`

## Core idea
Project switches no longer depend on a `true/false` swap flag.
They use an incrementing counter (`swapTick`) so every switch forces a fresh transition mount.

## Current flow
1. User runs a project command in compiler (`/rilli`, `/skillweave`, `/rentique`).
2. Compiler calls `triggerSwap()` from parent.
3. Parent increments `swapTick`.
4. `swapTick` is used in `key` values for transition layers:
   - `key={swapTick + "-in"}`
   - `key={swapTick + "-out"}`
5. Compiler schedules `setCurrentComponent(target)` after `900ms`.

Because keys always change, transition layers remount reliably on every switch.

## Why this fixed the bug
Before: a boolean `isSwap` was set `true` then reset too quickly, causing race/timing issues where transitions sometimes didn't fire (notably `Rilli -> Rentique` / `SkillWeave -> Rentique`).

Now: each switch increments a counter, so transition re-trigger is deterministic.

## Command handler helper
`Compiler.js` routes every project switch through `runProjectSwap(targetComponent)`. Since 2026-11-24 it:
- **always collapses the compiler** (`undoLoad`) when a swap starts. Before, only `/skillweave` did,
  so `/rilli` and `/rentique` left the open `/help` list over the new project's title (the
  "command box bugs out on Rentique" report).
- **ignores** a command for the project already on screen, and any project command sent during the
  900ms swap window (`swapTimer` ref, cleared on unmount). Before, stacked timeouts made the page
  flip through several projects.

## Compiler fade-in
`revealLandingPage()` in `Project.js` fades the compiler in with `delay: 0.6`. It was `3`, which left
the compiler invisible for about 4-5s after arriving on `/project`. It also skips the `videoRef` tween
when no local `<video>` is mounted (the YouTube embeds don't use one), which removed the GSAP
null-target warnings.

## Tuning points
- Transition start timing: in `Compiler.js` timeout before `setCurrentComponent` (currently `900ms`).
- Transition animation itself: in `Project.js` motion props for `.slide-in` and `.slide-out`.

## Safety notes
- Keep all project switch commands routed through `runProjectSwap`.
- If adding new projects, add command + call `runProjectSwap('NewProjectName')`.
