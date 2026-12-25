/* A lightweight DOM harness checks app.js directly, without a browser binary. */
const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const model = require("./scenarios.js");

const source = fs.readFileSync(__dirname + "/app.js", "utf8");
const html = fs.readFileSync(__dirname + "/index.html", "utf8");

function harness() {
  let focused;
  class Element {
    constructor(tag) {
      this.tagName = tag;
      this.children = [];
      this.listeners = {};
      this.attributes = {};
      this.classes = new Set();
      this.textContent = "";
      this.classList = {
        add: (name) => this.classes.add(name),
        toggle: (name, enabled) => enabled ? this.classes.add(name) : this.classes.delete(name)
      };
    }
    append(...children) { this.children.push(...children); }
    replaceChildren(...children) { this.children = children; }
    addEventListener(event, handler) { this.listeners[event] = handler; }
    setAttribute(key, value) { this.attributes[key] = value; }
    focus() { focused = this; }
    click() { if (!this.disabled && this.listeners.click) this.listeners.click(); }
  }
  const elements = new Map();
  for (const match of html.matchAll(/<([\w-]+)[^>]*\bid="([^"]+)"/g)) {
    assert.equal(elements.has(match[2]), false, "duplicate HTML id");
    const element = new Element(match[1]);
    element.hidden = /\bhidden\b/.test(match[0]);
    elements.set(match[2], element);
  }
  const document = {
    getElementById: (id) => elements.get(id),
    createElement: (tag) => new Element(tag)
  };
  // The controller has only explicitly supplied DOM and model APIs. No network,
  // timers, storage or other browser services are available to this VM context.
  vm.runInNewContext(source, {window: {CyberSafety: model}, document});
  return {get: (id) => elements.get(id), focused: () => focused};
}

test("controller renders the first scenario and initial progress", () => {
  const {get} = harness();
  assert.equal(get("lesson-heading").textContent, model.scenarios[0].title);
  assert.equal(get("progress").value, 0);
  assert.equal(get("choices").children.length, 3);
  assert.equal(get("feedback").hidden, true);
  assert.equal(get("continue").hidden, true);
});

test("incorrect answer shows teaching feedback and prevents repeated clicks", () => {
  const {get, focused} = harness();
  get("choices").children[0].click();
  assert.equal(get("progress").value, 1);
  assert.equal(get("feedback-title").textContent, "Let’s think it through.");
  assert.match(get("feedback-text").textContent, /Never share/);
  assert.equal(get("feedback").hidden, false);
  assert.equal(focused(), get("feedback"));
  assert.ok(get("choices").children.every((button) => button.disabled));
  get("choices").children[1].click();
  assert.equal(get("progress").value, 1);
  assert.equal(get("feedback-title").textContent, "Let’s think it through.");
});

test("next renders the next question and transfers focus", () => {
  const {get, focused} = harness();
  get("choices").children[1].click();
  get("continue").click();
  assert.equal(get("lesson-heading").textContent, model.scenarios[1].title);
  assert.equal(get("choices").children.length, 3);
  assert.equal(get("continue").hidden, true);
  assert.equal(get("feedback").hidden, true);
  assert.equal(focused(), get("lesson-heading"));
});

test("completion renders six habits and reset can be cancelled or confirmed", () => {
  const {get, focused} = harness();
  model.scenarios.forEach((scenario) => {
    get("choices").children[scenario.correct].click();
    get("continue").click();
  });
  assert.equal(get("completion").hidden, false);
  assert.match(get("result-summary").textContent, /6 of 6/);
  assert.equal(get("review-list").children.length, 6);
  get("restart").click();
  assert.equal(get("reset-confirm").hidden, false);
  assert.equal(focused(), get("cancel-reset"));
  get("cancel-reset").click();
  assert.equal(get("completion").hidden, false);
  assert.equal(get("reset-confirm").hidden, true);
  get("restart").click();
  get("confirm-reset").click();
  assert.equal(get("completion").hidden, true);
  assert.equal(get("progress").value, 0);
  assert.equal(get("choices").children.length, 3);
  assert.equal(focused(), get("lesson-heading"));
});

test("app shell references only local runtime assets and blocks network APIs", () => {
  const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+)"/g), (item) => item[1]);
  assert.ok(assets.every((asset) => !/^(?:[a-z]+:|\/\/)/i.test(asset)));
  assert.deepEqual(assets.filter((asset) => !asset.startsWith("#")).sort(),
    ["app.js", "scenarios.js", "styles.css"]);
  assert.match(html, /connect-src 'none'/);
  assert.match(html, /form-action 'none'/);
  assert.match(html, /name="viewport"/);
});
