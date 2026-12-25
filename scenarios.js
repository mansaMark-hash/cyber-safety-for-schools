/* Original fictional learning scenarios. This file contains no personal data. */
(function (root, factory) {
  const model = factory();
  if (typeof module === "object" && module.exports) module.exports = model;
  else root.CyberSafety = model;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const scenarios = [
    {
      id: "mobile-money", icon: "01", topic: "Scams and PINs",
      title: "A message about mobile money",
      situation: "A message says you have received prize money. It asks for your mobile money PIN to release the reward.",
      question: "What is the safest first step?",
      choices: [
        { text: "Share my PIN because the message promises money.", why: "Never share your private PIN with anyone. A reward is not a reason to disclose it." },
        { text: "Stop, keep my PIN secret and ask a trusted adult to help verify the claim.", why: "Keeping the PIN private and checking independently protects your account and money." },
        { text: "Forward the message to classmates so they can claim money too.", why: "Forwarding an unverified message may spread the scam to others." }
      ],
      correct: 1,
      takeaway: "A legitimate mobile money service does not need you to send your private PIN in a message. If you are worried, use a known official support channel with a trusted adult."
    },
    {
      id: "school-login", icon: "02", topic: "Phishing",
      title: "A school results link",
      situation: "An unexpected message claims your school results are available. It presses you to sign in through an unfamiliar link.",
      question: "What should you do?",
      choices: [
        { text: "Enter my school password quickly before the link expires.", why: "An unfamiliar link and pressure to act quickly can be warning signs." },
        { text: "Ask a friend to sign in first to see if it is safe.", why: "A friend's account should not be used to test an unknown link." },
        { text: "Open the school portal using the address I already know, or ask a teacher.", why: "Checking through a known school channel avoids handing credentials to an unknown website." }
      ],
      correct: 2,
      takeaway: "Pause before clicking. Check unexpected requests with the school using a contact or website you already trust."
    },
    {
      id: "group-chat", icon: "03", topic: "Cyberbullying",
      title: "A hurtful class group chat",
      situation: "Several people post mean comments about a classmate in a group chat and ask you to join in.",
      question: "What is a helpful and safe response?",
      choices: [
        { text: "Do not join in; support the classmate and tell a trusted adult.", why: "You can help without escalating the situation. A trusted adult can help decide how to report it." },
        { text: "Add jokes so the group will accept me.", why: "Joining in can make the harm worse, even when it feels like a joke." },
        { text: "Spread screenshots of the hurtful messages to more groups.", why: "Spreading harmful material can increase the harm. Share relevant evidence privately with a trusted adult instead." }
      ],
      correct: 0,
      takeaway: "You are not responsible for fixing bullying alone. Block or report it where appropriate, and seek private support from a teacher, parent or another trusted adult."
    },
    {
      id: "privacy", icon: "04", topic: "Privacy",
      title: "An online friendship",
      situation: "Someone you have only met online asks for your home address, daily school timetable and a private photo. They say not to tell anyone.",
      question: "Which action keeps you safer?",
      choices: [
        { text: "Share the details as long as they promise to keep them secret.", why: "Promises from someone online do not make it safe to share private information." },
        { text: "Keep my information private, end the conversation and tell a trusted adult.", why: "You are allowed to say no. A request for secrecy about private details is a warning sign." },
        { text: "Send a classmate's address instead.", why: "Other people's information also deserves protection. Never share it without permission." }
      ],
      correct: 1,
      takeaway: "Keep addresses, school routines, passwords and private images confidential. If a conversation feels uncomfortable, stop and ask for support. It is not your fault."
    },
    {
      id: "rumour", icon: "05", topic: "Misinformation",
      title: "A surprising announcement",
      situation: "An image circulating in a student group says school is closed tomorrow. It has no date or official source.",
      question: "What is the responsible thing to do?",
      choices: [
        { text: "Repost it immediately because many people have shared it.", why: "Many shares do not prove that a message is accurate." },
        { text: "Change the image to add a believable date and share it.", why: "Changing an unverified announcement can spread more false information." },
        { text: "Check with the school through an official channel before sharing.", why: "Checking the original source and date helps avoid spreading misleading information." }
      ],
      correct: 2,
      takeaway: "Check the source, date and context before sharing important news. Wait for an official announcement if the information is uncertain."
    },
    {
      id: "shared-device", icon: "06", topic: "Account security",
      title: "Using a school computer",
      situation: "You sign in to an email account on a shared computer. The browser asks whether it should save your password.",
      question: "Which response best protects your account?",
      choices: [
        { text: "Choose not to save the password, sign out when finished and close the session.", why: "Avoid leaving your password or an active account on a shared computer." },
        { text: "Save the password so future sessions will be quicker.", why: "Other people using the device may gain access to your saved account." },
        { text: "Leave the account open because I will return later.", why: "An unlocked session could give someone access to your email and private information." }
      ],
      correct: 0,
      takeaway: "Use a long, unique password or passphrase, activate account verification when available, and always sign out on a shared device."
    }
  ];

  for (const scenario of scenarios) {
    scenario.choices.forEach(Object.freeze);
    Object.freeze(scenario.choices);
    Object.freeze(scenario);
  }
  Object.freeze(scenarios);

  function newSession() {
    return { index: 0, answers: [] };
  }

  function evaluate(scenario, choiceIndex) {
    if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= scenario.choices.length) {
      throw new RangeError("Invalid answer option.");
    }
    return {
      choice: choiceIndex,
      correct: choiceIndex === scenario.correct,
      feedback: scenario.choices[choiceIndex].why,
      takeaway: scenario.takeaway
    };
  }

  function answer(session, choiceIndex) {
    if (session.index >= scenarios.length || session.answers.length !== session.index) return session;
    const result = evaluate(scenarios[session.index], choiceIndex);
    return { index: session.index, answers: [...session.answers, result] };
  }

  function next(session) {
    if (session.index >= scenarios.length || session.answers.length !== session.index + 1) return session;
    return { index: session.index + 1, answers: session.answers };
  }

  function summary(session) {
    const done = session.answers.length;
    return {
      completed: done,
      total: scenarios.length,
      correct: session.answers.filter((item) => item.correct).length,
      finished: session.index === scenarios.length
    };
  }

  return Object.freeze({ scenarios, newSession, evaluate, answer, next, summary });
});
