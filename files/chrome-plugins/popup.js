// Initialize button with users' preferred color
let btn1 = document.getElementById("btn1");
let btn2 = document.getElementById("btn2");

// When the button is clicked, inject setPageBackgroundColor into current page
// btn1.addEventListener("click", async () => {
//   let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

//   chrome.scripting.executeScript({
//     target: { tabId: tab.id },
//     func: setPageBackgroundColor,
//   });
// });

// // The body of this function will be executed as a content script inside the
// // current page
// function setPageBackgroundColor() {
//   chrome.storage.sync.get("color", ({ color }) => {
//     document.body.style.backgroundColor = color;
//   });
// }

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  const { action, payload } = request;
  console.log(action, payload, "popop got!,发发");
  // sendResponse("popop got!");
});

// 通信方式一

btn1.addEventListener("click", async (event) => {
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  chrome.tabs.sendMessage(tab.id, {
    action: "click",
    payload: "i come form popop",
  });
});
