# Demo and architecture

## 90-second demo

1. Open `index.html` from your downloaded project folder.
2. Show the private, offline practice notice and the progress panel.
3. Choose an unsafe answer in the mobile money scenario to demonstrate
   constructive feedback and the safer choice.
4. Select Next scenario and choose the safe school-login response.
5. Complete the remaining scenarios and show the score and habits summary.
6. Select Reset practice, then confirm to return progress to zero.

No real phone number, student information, password or external URL is needed.

## Project structure

```text
index.html                Page structure and accessibility labels
styles.css                Responsive and keyboard-focus design
scenarios.js              Original scenario data and pure learning functions
app.js                    DOM rendering, progress, feedback and reset controls
model.test.cjs            Dependency-free Node model tests
controller.test.cjs       DOM-controller tests with a lightweight harness
test_browser.py           Optional real-browser tests
package.json              Development test commands only
.github/workflows/tests.yml
README.md
TEACHER_GUIDE.md
DEMO_AND_ARCHITECTURE.md
```

## How the app works

```text
                 Fictional scenario data
                          |
                    +-----v------+
                    |  Model     |
                    | evaluate() |
                    | answer()   |
                    | next()     |
                    | summary()  |
                    +-----+------+
                          |
                In-memory progress
                          |
                   +------v------+
  Learner choice ->| Browser DOM |-> Feedback & progress
                   +-------------+
```

Each session starts with an index of zero and no answers. The model evaluates a
choice against the safest option. It creates a new answer state, preventing a
second choice from increasing the score. The next action increments the index
only after an answer is recorded. The controller renders educational feedback and
keeps all state in memory until reset or reload. There is no server or database.

The page enforces a restrictive content security policy to disallow network API
connections and form submission; local scripts and styles are the only assets.
The app avoids dynamic HTML insertion. All scenario content is rendered as
plain text using `textContent`.

## Extension ideas

- Add locally reviewed language translations and verify all safety terminology.
- Add new fictional scenarios and tests without adding data collection.
- Improve the accessible interaction and verify it with real learners through
  an appropriate, consented school safeguarding process.

Do not add tracking, score uploads or personal information to this educational
prototype by default.
