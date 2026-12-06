# Findings

A finding is a lesson from a project's retro that belongs to the core, not to that project. Name the file `<date>-<topic>.md` (for example `2026-12-01-notes-file-rounds.md`). It holds four things: what happened, the evidence (links to the project's retro and trials log), the core file or role it touches, and why it may help other projects. The owner adds it on a branch in this repository; `specdonewright` decides what to do with it on its own roadmap. The project records the finding and where it went in its trials log, and does nothing more.

The path from file to roadmap:

1. The owner adds the file on a branch; there is no status field and no index.
2. Product reads each finding not named in `ROADMAP.md`'s Findings placed table at the start of each roadmap review and each archive's roadmap-edit review; not named means unread.
3. Product writes one line per finding in that run's notes file: a new row, `grouped in R<n>`, or declined with a reason. A finding is input, never a requirement; defer is the default.
4. The owner decides: a new row, an order change and a decline each need the owner's yes.
5. In the same edit, the table's Placed as column gets `R<n>`, `grouped in R<n>` or `Declined: <reason>`, and a new row's Serves links the finding with `F:`. The finding file is not edited.

A lesson for the sending project itself goes to its own profile or roadmap, not here.
