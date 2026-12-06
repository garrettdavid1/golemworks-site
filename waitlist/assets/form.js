"use strict";
// Sends each waitlist or removal form on the page to the hub and says what came back, under that form.
for (const form of document.querySelectorAll("form[data-post]")) {
  const result = form.parentElement.querySelector(".result");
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
}
