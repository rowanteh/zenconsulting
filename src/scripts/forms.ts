// Sends a form to the Azure function (stage 5). Until its address is set in src/data/site.ts,
// or if sending fails, people are offered a ready-written email instead. It never claims a message was sent when it wasn't.
import { contactEmail, formEndpoint } from "../data/site";

interface Options { form: HTMLFormElement; success: string; payload: () => Record<string, unknown>; email: () => { subject: string; body: string } }

export function connectForm({ form, success, payload, email }: Options) {
  const status = form.querySelector<HTMLElement>(".form-status")!;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

  const offerEmail = () => {
    const { subject, body } = email();
    const link = document.createElement("a");
    link.href = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    link.textContent = `email it to ${contactEmail}`;
    status.replaceChildren("Sorry, we can't send this form at the moment. Please ", link, " instead. Your details are already filled in.");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!formEndpoint) return offerEmail();
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(formEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload()) });
      if (!response.ok) throw new Error(String(response.status));
      status.textContent = success;
      form.reset();
    } catch {
      offerEmail();
    } finally {
      button.disabled = false;
    }
  });
}
