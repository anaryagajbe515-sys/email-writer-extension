function getEmailBody() {
  const emailBodies = document.querySelectorAll(".a3s.aiL");
  if (!emailBodies.length) return "";
  return emailBodies[emailBodies.length - 1].innerText.trim();
}

function insertReplyText(replyText) {
  const composeBox = document.querySelector('[role="textbox"][aria-label*="Message Body"]');
  if (composeBox) {
    composeBox.focus();
    composeBox.innerText = replyText;
    composeBox.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

async function generateReply(emailContent, tone) {
  const response = await fetch("http://localhost:8080/api/email/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ emailContent, tone }),
  });

  if (!response.ok) {
    throw new Error(`Backend error: ${response.status}`);
  }
  return await response.text();
}

function createToneSelect() {
  const select = document.createElement("select");
  select.id = "smart-ai-tone-select";
  select.style.marginLeft = "8px";
  select.style.padding = "5px 10px";
  select.style.borderRadius = "14px";
  select.style.border = "1px solid #dadce0";
  select.style.backgroundColor = "#fff";
  select.style.color = "#202124";
  select.style.fontSize = "13px";
  select.style.cursor = "pointer";

  const tones = [
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "friendly", label: "Friendly" },
    { value: "formal", label: "Formal" },
  ];

  tones.forEach((t) => {
    const option = document.createElement("option");
    option.value = t.value;
    option.textContent = t.label;
    select.appendChild(option);
  });

  return select;
}

function createAiButton(toneSelect) {
  const btn = document.createElement("button");
  btn.id = "smart-ai-reply-btn";
  btn.innerText = "AI Reply";
  btn.type = "button";
  btn.style.marginLeft = "8px";
  btn.style.padding = "6px 12px";
  btn.style.borderRadius = "18px";
  btn.style.border = "none";
  btn.style.backgroundColor = "#1a73e8";
  btn.style.color = "#fff";
  btn.style.cursor = "pointer";
  btn.style.fontWeight = "500";

  btn.addEventListener("click", async () => {
    const originalEmail = getEmailBody();
    if (!originalEmail) {
      alert("Email body nahi mil paayi.");
      return;
    }

    const selectedTone = toneSelect ? toneSelect.value : "professional";
    const oldText = btn.innerText;
    btn.innerText = "Generating...";
    btn.disabled = true;

    try {
      const reply = await generateReply(originalEmail, selectedTone);
      insertReplyText(reply);
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      btn.innerText = oldText;
      btn.disabled = false;
    }
  });

  return btn;
}

const observer = new MutationObserver(() => {
  const sendButton = document.querySelector('[data-tooltip^="Send"]');
  if (
    sendButton &&
    sendButton.parentElement &&
    !document.querySelector("#smart-ai-reply-btn")
  ) {
    const toneSelect = createToneSelect();
    const aiBtn = createAiButton(toneSelect);

    sendButton.parentElement.insertAdjacentElement("afterend", toneSelect);
    toneSelect.insertAdjacentElement("afterend", aiBtn);
  }
});

observer.observe(document.body, { childList: true, subtree: true });