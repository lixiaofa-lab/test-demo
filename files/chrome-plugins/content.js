// 例子1
// console.log(window.web , 'content.js');
// console.log(a);

// console.log(chrome);
// console.log(window);

// -------------------------------------------

// 例子2

const btn = document.createElement("button");

btn.innerText = `send`;
btn.style.position = "absolute";
btn.style.top = 0;
btn.style.zIndex = 999;
btn.style.backgroundColor = "blue";
btn.style.color = "white";
btn.style.border = "none";
btn.style.padding = "10px 20px";
btn.style.borderRadius = "5px";
btn.style.cursor = "pointer";

btn.addEventListener("click", () => {
  chrome.runtime.sendMessage({
    action: "toPopop",
    payload: "i come form popop",
  });
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const { action, color: payload } = request;
  if (action == "change_background_color") {
    document.body.style.backgroundColor = payload;
    btn.style.backgroundColor = payload;
  }
  sendResponse("content got!");
});

document.body.appendChild(btn);
