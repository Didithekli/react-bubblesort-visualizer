---
trigger: always_on
description: Require a linked GitHub issue in Project #3 before opening or merging any pull request.
---

# Require Linked GitHub Issue Before Opening or Merging PRs

Never open or merge a pull request without an associated GitHub issue tracked in Project #3 (`Didithekli/react-bubblesort-visualizer`):

1. **Before opening a PR**, confirm an issue exists for the work. If not, create one (including the documentation/README validation checkbox) and add it to GitHub Project #3 (`https://github.com/users/Didithekli/projects/3`).
2. **When starting work**, move the issue to **In Progress** in Project #3.
3. **In the PR description**, link the issue with a closing keyword (`Resolves #<number>`) so GitHub links the PR under Project #3 and closes the issue on merge.
4. **After merging**, verify the issue shows the linked PR and has status **Done** in Project #3.
