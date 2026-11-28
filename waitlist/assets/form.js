"use strict";
// Sends a waitlist or removal form to the hub and says what came back.
const form = document.querySelector("form[data-post]");
const result = document.querySelector(".result");
const say = (text, failed) => {
  result.textContent = text;
  result.classList.toggle("failed", failed);
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = form.elements.email;
  if (!email.value.trim() || !email.checkValidity()) {
    say("Enter an email address like you@example.com.", true);
    return email.focus();
  }
  try {
    const response = await fetch(form.dataset.post, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email.value }) });
    if (!response.ok) {
      const { error } = await response.json().catch(() => ({}));
      return say(error ? `${error[0].toUpperCase()}${error.slice(1)}.` : "That did not work. Try again later.", true);
    }
    say(form.dataset.done, false);
    form.reset();
  } catch {
    say("Could not reach the server. Try again.", true);
  }
});
