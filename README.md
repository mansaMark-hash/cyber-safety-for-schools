# Cyber Safety for Schools

**Think before you tap.** An independent, accessible educational web app for
practising safer online decisions in a fictional school setting. Developed with
Ugandan students and everyday digital experiences in mind.

## Why this project?

Digital safety is not just about identifying malicious messages. Learners need
practical habits for checking a claim, protecting their accounts, helping others
and asking a trusted adult for support.

The Uganda Communications Commission's public child online protection and
digital-safety campaigns motivated the local context of the learning content.
This app is an independent educational prototype, not part of any official
programme and not affiliated with UCC or any school.

## Features

- Six realistic but fictional, multiple-choice scenarios.
- Supportive feedback explaining both the selected answer and the safest action.
- A progress tracker and practice summary.
- Reset and repeat to support shared-device classroom use.
- Responsive layouts, native keyboard-accessible buttons, visible focus, and
  reduced-motion support.
- Offline use after downloading the project. No logins, server, analytics,
  trackers, cookies, or stored student data.
- Plain HTML, CSS and JavaScript; **no runtime dependencies**.

| Scenario | Learning objective |
| --- | --- |
| Mobile money | Protect private PINs and verify suspicious rewards |
| School results | Identify a possible phishing request |
| Class group chat | Respond safely to cyberbullying |
| Online friendship | Keep personal information private and seek help |
| School rumour | Verify an announcement before sharing |
| Shared computer | Sign out and avoid saving passwords on shared devices |

## Quick start

1. Download the repository or clone it using Git.
2. Keep `index.html`, `styles.css`, `scenarios.js` and `app.js` in the same
   directory.
3. Open `index.html` in a recent web browser. No installation, web server or
   internet connection is needed. On a Linux desktop, you can use
   `xdg-open index.html` from the project folder.

The app works offline from a local copy. A previously visited *hosted* page
is not guaranteed to be available offline; the app does not install a service
worker or cache remote pages.

For a classroom walkthrough, read [TEACHER_GUIDE.md](TEACHER_GUIDE.md).
For a short demo and technical explanation, see [DEMO_AND_ARCHITECTURE.md](DEMO_AND_ARCHITECTURE.md).

## Development and tests

Node.js 20+ is needed for the model tests only:

```bash
npm run check
npm test
```

For optional browser integration tests (requires an initial internet-enabled
environment to install the test tools):

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install playwright==1.62.0
python -m playwright install chromium
python -m unittest test_browser.py -v
```

If Chromium is already available locally and compatible with Playwright:

```bash
CHROMIUM_EXECUTABLE=/path/to/chromium python -m unittest test_browser.py -v
```

Browser tests load the real local entry point in isolated, offline contexts and
check progress, feedback, reset, mobile layout and keyboard interactions. GitHub
Actions is configured to run both the built-in Node test suite and the browser
tests. CI results must be checked after the first push.

## Privacy and safety

Progress records only anonymous, fictional answer choices in the current page's
JavaScript memory. It is not an assessment record: reloading or closing the
page clears it. No personal input is requested. No account, form submission,
local storage, session storage, analytics or network service is used.

Do not use this app to collect a learner's personal experiences or test real
links, credentials, accounts or phone numbers. This is a learning tool, not a
reporting service, an account-security product or a substitute for professional
safeguarding support. If someone describes online harm, seek help from a trusted
adult and follow the school's safeguarding procedure.

The scenarios and people in them are fictional. No real school logos,
student names or endorsements are used.

## Public context and resources

These external resources provide background on digital safety in Uganda. They
are not required to use the app.

- Uganda Communications Commission,
  [Child Online Protection campaign at Kololo Secondary School](https://www.ucc.co.ug/ucc-launches-child-online-protection-campaign-at-kololo-secondary-school/)
  (7 October 2026).
- Uganda Communications Commission,
  [Be a Cyber Hero campaign](https://www.ucc.co.ug/be-a-cyber-hero-campaign-launched-to-promote-safer-digital-spaces/)
  (published 17 August 2026).

Campaign coverage identifies protection of private information, critical
judgement, responsible sharing and asking trusted adults for help as important
themes. The app does not reproduce campaign materials or claim endorsement.

## Development disclosure

This is an AI-assisted educational starter project prepared for Mark to review,
run, customize and explain as part of his cybersecurity learning portfolio.
It does not represent completed work with a school, a pilot study, proven
learning outcomes or prior independent authorship.
