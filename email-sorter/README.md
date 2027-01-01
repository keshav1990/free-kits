# Email sorter

Sorts your new emails by itself, every 5 minutes, on your own computer. It moves ads and partner offers to their own folders, writes reply drafts, and leaves the rest in the inbox. It never sends and never deletes an email. Names and other personal details are hidden before Claude sees anything.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

Works with Gmail, Outlook, Hostinger, Yahoo, iCloud and most other mailboxes. Runs on a Mac or Linux.

## Install

You need a Claude plan that includes [Claude Code](https://code.claude.com/docs/en/setup), signed in on this computer.

    uv tool install "git+https://github.com/keshav1990/free-kits#subdirectory=email-sorter"
    email-sorter setup

Got this as a zip? Unzip it, type `bash` and a space in Terminal, drag in the file `install.sh`, and press Enter. That does both steps and needs no `uv`.

No `uv` yet? [Install it first](https://docs.astral.sh/uv/getting-started/installation/). Python 3.11 or newer is needed; uv gets it for you.

Setup asks which mailbox you use, shows how to get the login, and asks what kind of business it is and five questions about it. Then it opens a page that shows what it would do. Nothing in your mailbox changes until you switch it on.

| Command | What it does |
|---|---|
| `email-sorter on` | Sorts by itself every 5 minutes |
| `email-sorter off` | Stops it |
| `email-sorter look` | Shows what it would do, changes nothing |
| `email-sorter page` | Opens the page with the results |
| `email-sorter new` | Asks for the mailbox again |

It runs while the computer is awake and catches up after sleep.

## Make it yours

Setup starts you with groups that fit your business:

| Business | Groups |
|---|---|
| Services, agency or other | New client, client help, partner |
| Freight or trucking | Quote request, where is my load, damage and claims, carriers |
| Car shop | Booking or quote, is my car ready, problem after a repair, parts suppliers |
| Online shop or support tickets | Delayed order, damaged order, not received, question |

Each one also has Account, and Ads and news. To change a group, a folder or how it replies, edit `~/email-sorter/rules.toml` in plain words. To choose another business, delete that file and run `email-sorter setup`.

## Connect your mailbox

Type the login only into setup, never into a chat or an email.

**Gmail or Google Workspace.** Turn on [2-Step Verification](https://myaccount.google.com/signinoptions/two-step-verification), then create an [app password](https://myaccount.google.com/apppasswords). If the page says it isn't available, it is usually a work or school account, or one with Advanced Protection: ask your administrator. A new Google password ends the app password. [Google's help](https://support.google.com/accounts/answer/185833)

**Outlook.com or Microsoft 365.** Microsoft no longer accepts passwords from scripts, so you register a small app of your own once. You need a Microsoft Entra directory. Work accounts have one; for a personal account, Microsoft asks you to create an Azure account first, which may ask for a card.

1. Open [Microsoft Entra](https://entra.microsoft.com), then Entra ID, App registrations, New registration.
2. Name it Email sorter. Choose **Any Entra ID Tenant + Personal Microsoft accounts**. Leave the redirect address empty. Press Register.
3. Copy the **Application (client) ID**.
4. Under Authentication, set **Allow public client flows** to Yes and save.
5. Paste the ID into setup. It shows an address and a code: open the address, type the code, sign in and accept.

It doesn't ask for permission to send. At work, an administrator may have to approve it. [Microsoft's help](https://learn.microsoft.com/entra/identity-platform/quickstart-register-app)

**Hostinger.** Open Emails and your domain, then Agentic Mail, then API access. Create a token for one mailbox. It is shown once.

**Yahoo.** Create an app password in your account's security settings.

**iCloud.** At [account.apple.com](https://account.apple.com), under Sign-In and Security, create an app-specific password.

**Another mailbox.** Ask your email company for the IMAP server name. The port is 993 unless you add another, such as `imap.example.com:1993`.

To remove a login, run `rm -f ~/email-sorter/.env ~/email-sorter/microsoft.json`, then delete the app password, token or app where you made it.

## What Claude is shown

A filter on your computer runs first:

1. [Presidio](https://microsoft.github.io/presidio/), Microsoft's open privacy library, finds names, places, companies, phone and card numbers. It is also taught to find emails, links, street addresses, dates, amounts and reference numbers.
2. A word list then hides every word it doesn't know, which catches names that Presidio misses.

Emails that look like receipts, invoices or login codes, or hold a card number or password, are not shown to Claude. Nor are emails in other languages, because the filter can't check them. These stay in the inbox.

Freight and support tickets need emails about an order to be sorted, so those two groups of settings show them to Claude with the numbers and amounts hidden. To keep them on your computer, set `read_orders = false` in `rules.toml`.

No filter is perfect. A name that is also an ordinary word, such as Sunny, can slip through, and the filter sometimes hides too much. Open "What Claude was shown" on the page to check.

## Files in ~/email-sorter

| File | What it is |
|---|---|
| `.env` | Your login, company answers and Claude model. Never share it. Hidden in Finder: press Command, Shift and the full stop |
| `microsoft.json` | Only for Outlook: your sign-in. Never share it |
| `rules.toml` | The groups, folders and reply rules. Change these to fit you |
| `page.html` | The results |
| `history.jsonl`, `log.txt` | What was sorted, and each run |

If an email lands in the wrong folder, move it back to the inbox. It won't be sorted again. Then change the words for that group in `rules.toml`.

On a Linux server, run `claude setup-token` once and put the result in `.env` as `CLAUDE_CODE_OAUTH_TOKEN`.

The word list is [SCOWL](http://wordlist.aspell.net/) by Kevin Atkinson; its notice is in `words.txt`.

## Built with

| Library | What it does here |
|---|---|
| [presidio-analyzer](https://pypi.org/project/presidio-analyzer/) | Finds personal details |
| [imap-tools](https://pypi.org/project/imap-tools/) | Reads Gmail, Yahoo, iCloud and other mailboxes |
| [msal](https://pypi.org/project/msal/) | Signs in to Outlook, by Microsoft |
| [requests](https://pypi.org/project/requests/), [truststore](https://pypi.org/project/truststore/) | Secure connections to Hostinger and Outlook |
| [beautifulsoup4](https://pypi.org/project/beautifulsoup4/) | Turns web-style emails into plain text |
| [pydantic-settings](https://pypi.org/project/pydantic-settings/) | Checks the settings and Claude's answers |
| [jinja2](https://pypi.org/project/jinja2/) | Builds the results page |
| [typer](https://pypi.org/project/typer/), [filelock](https://pypi.org/project/filelock/) | The commands, and one run at a time |
