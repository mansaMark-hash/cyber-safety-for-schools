const assert = require("node:assert/strict");
const test = require("node:test");
const model = require("./scenarios.js");

test("complete and distinct fictional scenario topics", () => {
  assert.equal(model.scenarios.length, 6);
  assert.equal(new Set(model.scenarios.map((s) => s.id)).size, 6);
  for (const scenario of model.scenarios) {
    assert.ok(scenario.situation && scenario.title && scenario.question && scenario.takeaway);
    assert.equal(scenario.choices.length, 3);
    assert.ok(scenario.correct >= 0 && scenario.correct < scenario.choices.length);
    for (const choice of scenario.choices) assert.ok(choice.text && choice.why);
  }
});

test("new session is empty and begins at zero", () => {
  assert.deepEqual(model.summary(model.newSession()), {
    completed: 0, total: 6, correct: 0, finished: false
  });
});

test("every option is scored consistently and has feedback", () => {
  model.scenarios.forEach((scenario) => {
    scenario.choices.forEach((_, index) => {
      const result = model.evaluate(scenario, index);
      assert.equal(result.correct, index === scenario.correct);
      assert.equal(result.feedback, scenario.choices[index].why);
      assert.equal(result.takeaway, scenario.takeaway);
    });
  });
});

test("invalid indexes are rejected", () => {
  for (const choice of [-1, 3, 0.4, NaN, undefined, "1"]) {
    assert.throws(() => model.evaluate(model.scenarios[0], choice), RangeError);
  }
});

test("next is blocked until the learner has answered", () => {
  const session = model.newSession();
  assert.strictEqual(model.next(session), session);
});

test("answer is immutable, advances progress but not scenario", () => {
  const session = model.newSession();
  const answered = model.answer(session, model.scenarios[0].correct);
  assert.equal(session.answers.length, 0);
  assert.equal(answered.index, 0);
  assert.equal(model.summary(answered).completed, 1);
  assert.equal(model.summary(answered).correct, 1);
  assert.notStrictEqual(answered, session);
});

test("double answering cannot inflate the score", () => {
  const answered = model.answer(model.newSession(), 0);
  assert.strictEqual(model.answer(answered, 1), answered);
  assert.equal(answered.answers.length, 1);
  assert.equal(model.summary(answered).correct, 0);
});

test("progress advances one scenario and preserves earlier answers", () => {
  const answered = model.answer(model.newSession(), 1);
  const advanced = model.next(answered);
  assert.equal(advanced.index, 1);
  assert.deepEqual(advanced.answers, answered.answers);
  assert.strictEqual(model.next(advanced), advanced);
});

test("completes all six with a perfect score", () => {
  let session = model.newSession();
  for (const scenario of model.scenarios) {
    session = model.answer(session, scenario.correct);
    session = model.next(session);
  }
  assert.deepEqual(model.summary(session), {
    completed: 6, total: 6, correct: 6, finished: true
  });
  assert.strictEqual(model.next(session), session);
  assert.strictEqual(model.answer(session, 0), session);
});

test("completion remains supportive for wrong answers", () => {
  let session = model.newSession();
  for (const scenario of model.scenarios) {
    session = model.next(model.answer(session, (scenario.correct + 1) % 3));
  }
  assert.equal(model.summary(session).correct, 0);
  assert.equal(model.summary(session).finished, true);
});

test("new practice clears previous answers without mutating old session", () => {
  const previous = model.answer(model.newSession(), 1);
  const reset = model.newSession();
  assert.equal(model.summary(reset).completed, 0);
  assert.equal(previous.answers.length, 1);
});
