# Project Page Architecture

## Entry
- Route: `/project`
- File: `src/components/Projects/Project.js`

## Main responsibility
Hosts project showcase modules and lets user switch them via compiler commands.

## Major children
- `Compiler` (project command navigator)
- `Rilli`
- `SkillWeave`
- `Rentique`

## Interaction model
- Commands switch `currentComponent`
- Transition layers (`slide-in` / `slide-out`) animate project swaps
- Theme variables change per selected project via GSAP

## Text layout (`src/index.css`, PROJECTS block)
Every project page uses the same text structure, on one centred **56vw reading column**:
- `.ProjectDeetTop p`: the one-line intro (2.3vw).
- `.ProjectDeetBottom`: a 3-column grid (`1fr 2fr 1fr`) of Role / Tasks / Stack, with a thin rule
  above it and small uppercase labels (`.Head`).
- Body `p` inside `.ProjectCont`: 1.3vw, line-height 1.65. The first body paragraph has
  `className='Lead'` (1.75vw) and opens the section.
- `.ProjectCont` has an explicit `width: 100%`. It used to get its width only from the old paragraph padding.

To add a project, copy `Rilli.js`, `SkillWeave.js` or `Rentique.js` and keep these class names.

## Key state
- `currentComponent`
- `swapTick` (transition remount counter)
- `isHelp`

## Useful files
- `src/components/Projects/Project.js`
- `src/components/Projects/Compiler.js`
- `src/Commands.js`
- `WorkMDs/PROJECT_PAGE/TRANSITIONS_AND_SWAPS.md`
