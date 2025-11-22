// 插件安装或更新时的处理
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('Screen Annotation Assistant installed');
    
    // 设置默认配置
    chrome.storage.local.set({
      currentTool: 'pen-tool',
      currentColor: '#FF0000'
    });
  } else if (details.reason === 'update') {
    console.log('Screen Annotation Assistant updated');
  }
});



// 处理快捷键命令
chrome.commands.onCommand.addListener((command) => {
  if (command === 'toggle-annotation') {
    // 获取当前活动标签页
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        // 向content script发送切换标注模式的消息
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'toggleAnnotation'
        });
      }
    });
  }
});