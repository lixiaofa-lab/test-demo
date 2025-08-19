let color = "#3aa757";

console.log("background excute time");

chrome.runtime.onInstalled.addListener(() => {
  console.log(99);

  chrome.storage.sync.set({ color });

  console.log("Default background color set to %cgreen", `color: ${color}`);
});

// 添加事件监听器以监听存储区域中的数据更改
chrome.storage.onChanged.addListener(function (changes, namespace) {
  // console.log("Storage changed:", changes, namespace);
  for (var key in changes) {
    if (key === "color") {
      var newValue = changes[key].newValue;
      console.log("New value of color:", newValue);

      // 这里可以根据需要执行其他操作

      // 如何修改浏览器 content.css 的背景色
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "change_background_color",
          color: newValue,
        });
      });
    }
  }
});

// 通信核心API：
chrome.runtime.onMessage.addListener(async (request, sender, sendResponse) => {
  const { action, payload } = request;
  // console.log(action, payload, "background got");
  console.log("sender", sender, "request", request);
  // sendResponse("background got")

  chrome.tabs.remove(sender.tab.id); //关闭标签页

  //最小化当前标签页
  // chrome.windows.update(sender.tab.windowId, { state: "minimized" });
  // chrome.windows.getCurrent(function (window) {
  //   chrome.windows.update(window.id, { state: "minimized" });
  // });

  // chrome.windows.getCurrent(function (window) {
  //   chrome.windows.update(window.id, { state: "minimized" });
  // });

  // chrome.tabs.get(sender.tab.id, async (tab) => {
  //   console.log("tab", tab);
  //   await chrome.tabs.update(sender.tab.id, { state: "minimized" });
  //   // console.log(`Tab ${tab.id} is ${muted ? "muted" : "unmuted"}`);
  // });
});
