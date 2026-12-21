# yarn-cat

![A ginger tabby bats a ball of pink yarn to the Claude Code critter, which kicks it back](assets/yarn-cat.gif)

A mod for Claude Code. While Claude is working, a ginger tabby and the little Claude Code critter play catch with a ball of yarn, just above the usual spinner line.

## Install

At the prompt of a terminal session:

```
/plugin install yarn-cat --marketplace daan1shh/yarn-cat
```

From a shell:

```
claude plugin install yarn-cat --marketplace daan1shh/yarn-cat
```

In the desktop app, click + next to the prompt box, then Plugins, Add marketplace with `daan1shh/yarn-cat`, then Add plugin.

While this repository is private, you need to be invited to it on GitHub, and your computer needs to be signed in to GitHub (`gh auth login`, then `gh auth setup-git`).

## Good to know

- It uses no tokens. The animation is drawn on your own computer and nothing is sent to the model.
- It needs a window at least 42 columns wide. In a narrower one you see the normal spinner.
- It holds still if you have reduced motion turned on.
- It draws in the terminal and the desktop app. VS Code keeps its normal spinner.

## Changing it

The colors and speed are at the top of `hooks/cat.tsx`. The drawing and the moves are in `hooks/scene.ts`. Run the tests with `claude plugin test .`
