---
name: set-up-email-sorter
description: Use when the user wants their own real mailbox (Gmail, Outlook, Hostinger, Yahoo, iCloud) sorted by itself with reply drafts, or needs help installing, changing or stopping the email sorter.
---

# Set up the email sorter

The kit is three folders above this skill's folder. Its `README.md` has the steps for each mailbox, and `EXAMPLE.md` shows what setup asks and what comes out.

1. Mac or Linux only. Ask which mailbox they use, and show the README steps for that one.
2. Setup asks for a login, so the user runs it in their own Terminal: `bash "<the kit's full path>/install.sh"`. Never ask for a password or token in the chat, and never open `~/email-sorter/.env`.
3. Setup ends with a page that shows what it would do. Nothing in the mailbox has changed yet. Go through that page with them, above all "What Claude was shown".
4. Wrong folder? Change the words for that group in `~/email-sorter/rules.toml`, then run `email-sorter look`.
5. Only when they are happy, they run `email-sorter on`. `email-sorter off` stops it.

It never sends or deletes email. The privacy filter is not perfect, so say that, and let them decide.
