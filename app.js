/* The app uses no network or persistent browser storage. */
(function () {
  "use strict";
  const model = window.CyberSafety;
  const byId = (id) => document.getElementById(id);
  const heading = byId("lesson-heading");
  const choices = byId("choices");
  const feedback = byId("feedback");
  const continueButton = byId("continue");
  const confirm = byId("reset-confirm");
  let session = model.newSession();

  function node(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }

  function showProgress() {
    const status = model.summary(session);
    byId("progress").value = status.completed;
    byId("progress").max = status.total;
    byId("progress-label").textContent = status.completed + " of " + status.total + " scenarios completed";
    byId("progress").setAttribute("aria-label", "Practice progress: " + status.completed + " of " + status.total);
    const list = byId("topic-list");
    list.replaceChildren();
    model.scenarios.forEach((scenario, index) => {
      const completed = index < status.completed;
      const active = !status.finished && index === session.index;
      const li = node("li", completed ? "completed" : "");
      if (active) li.setAttribute("aria-current", "step");
      const num = node("span", "topic-num", completed ? "✓" : scenario.icon);
      num.setAttribute("aria-hidden", "true");
      li.append(num, node("span", "", scenario.topic));
      if (completed) li.setAttribute("aria-label", scenario.topic + ", completed");
      list.append(li);
    });
  }

  function closeReset(restoreFocus) {
    confirm.hidden = true;
    byId("restart").setAttribute("aria-expanded", "false");
    if (restoreFocus) byId("restart").focus();
  }

  function render(focusHeading) {
    showProgress();
    closeReset(false);
    byId("lesson-meta").replaceChildren();
    choices.replaceChildren();
    feedback.hidden = true;
    continueButton.hidden = true;
    byId("completion").hidden = true;
    byId("question-area").hidden = false;
    const status = model.summary(session);
    if (status.finished) {
      heading.textContent = "Practice complete!";
      byId("lesson-meta").append(node("span", "pill", "ALL SCENARIOS COMPLETE"));
      byId("situation").textContent = "You have worked through every fictional situation.";
      byId("question-area").hidden = true;
      byId("completion").hidden = false;
      byId("result-summary").textContent = "You chose the safest response on " + status.correct + " of " + status.total + " first attempts.";
      const review = byId("review-list");
      review.replaceChildren();
      model.scenarios.forEach((scenario) => review.append(node("li", "", scenario.takeaway)));
    } else {
      const scenario = model.scenarios[session.index];
      byId("lesson-meta").append(
        node("span", "pill", "SCENARIO " + (session.index + 1) + " / " + status.total),
        node("span", "", scenario.topic)
      );
      heading.textContent = scenario.title;
      byId("situation").textContent = scenario.situation;
      byId("question").textContent = scenario.question;
      scenario.choices.forEach((choice, index) => {
        const button = node("button", "choice");
        button.type = "button";
        const letter = node("span", "choice-letter", String.fromCharCode(65 + index));
        letter.setAttribute("aria-hidden", "true");
        button.append(letter, node("span", "choice-label", choice.text));
        button.addEventListener("click", () => selectAnswer(index));
        choices.append(button);
      });
    }
    if (focusHeading) heading.focus();
  }

  function selectAnswer(choiceIndex) {
    const updated = model.answer(session, choiceIndex);
    if (updated === session) return;
    session = updated;
    showProgress();
    const scenario = model.scenarios[session.index];
    const result = session.answers[session.index];
    Array.from(choices.children).forEach((button, index) => {
      button.disabled = true;
      if (index === scenario.correct) {
        button.classList.add("safe");
        button.append(node("span", "choice-result", "Safest choice"));
      }
      if (index === choiceIndex) {
        button.classList.add("selected");
        if (!result.correct) button.append(node("span", "choice-result", "Your choice"));
      }
    });
    feedback.classList.toggle("try-again", !result.correct);
    byId("feedback-title").textContent = result.correct ? "Good choice!" : "Let’s think it through.";
    byId("feedback-text").textContent = result.feedback;
    byId("takeaway").textContent = result.takeaway;
    feedback.hidden = false;
    continueButton.hidden = false;
    continueButton.textContent = session.index === model.scenarios.length - 1
      ? "See results →" : "Next scenario →";
    feedback.focus();
  }

  continueButton.addEventListener("click", () => {
    const updated = model.next(session);
    if (updated !== session) {
      session = updated;
      render(true);
    }
  });
  byId("restart").setAttribute("aria-controls", "reset-confirm");
  byId("restart").setAttribute("aria-expanded", "false");
  byId("restart").addEventListener("click", () => {
    confirm.hidden = false;
    byId("restart").setAttribute("aria-expanded", "true");
    byId("cancel-reset").focus();
  });
  byId("cancel-reset").addEventListener("click", () => closeReset(true));
  byId("confirm-reset").addEventListener("click", () => {
    session = model.newSession();
    render(true);
  });

  render(false);
})();
