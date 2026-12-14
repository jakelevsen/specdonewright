# Owner queue

What the owner would have been asked, with a provisional answer so work continues; reviewed in one sitting. Answered
entries move to the change or doc they affect and are deleted here.

## Decisions taken provisionally

None waiting; open owner questions are in the [roadmap](../../ROADMAP.md#open-for-the-owner).

## Manual steps waiting

- **meeting-run, reinstall (task 2.1):** after the next release tag, run
  `node scripts/install.mjs install --target . --layers planning,delivery --ref <tag>`, then `npm run team:check`.
- **meeting-run, one real meeting run (task 2.2):** after the reinstall, run `/team-planning-lead` as a meeting run and
  report: was any agent called before the close; did unplaced things go to Ideas without a question; did the close run
  Product once and remove the `[not final]` marks. The test plan's manual scenarios pass on this report.
