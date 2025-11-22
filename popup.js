document.addEventListener('DOMContentLoaded', function() {
  console.log('屏幕标注助手: Popup页面已加载');
  
  // 显示错误消息
  function showErrorMessage(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 10px;
      left: 10px;
      right: 10px;
      background-color: #f44336;
      color: white;
      padding: 10px;
      border-radius: 4px;
      z-index: 1000;
      font-size: 12px;
    `;
    errorDiv.textContent = message;
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 3000);
  }
  
  // 切换工具函数
  function switchToTool(toolId) {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs && tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'switchTool',
          tool: toolId
        }, function(response) {
          if (chrome.runtime.lastError) {
            console.error('切换工具错误:', chrome.runtime.lastError.message);
          } else {
            console.log('工具切换成功:', toolId);
          }
        });
      }
    });
  }
  
  // 切换颜色函数
  function switchToColor(color) {
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs && tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: 'switchColor',
          color: color
        }, function(response) {
          if (chrome.runtime.lastError) {
            console.error('切换颜色错误:', chrome.runtime.lastError.message);
          } else {
            console.log('颜色切换成功:', color);
          }
        });
      }
    });
  }
  
  // 工具选择逻辑
  const toolButtons = document.querySelectorAll('.tool-btn');
  console.log('找到工具按钮数量:', toolButtons.length);
  
  toolButtons.forEach(button => {
    button.addEventListener('click', function() {
      console.log('工具按钮被点击:', this.id);
      toolButtons.forEach(btn => btn.classList.remove('selected'));
      this.classList.add('selected');
      
      // 保存工具选择
      chrome.storage.local.set({ currentTool: this.id }, function() {
        console.log('工具已保存:', this.id);
      });
      
      // 自动切换工具
      switchToTool(this.id);
    });
  });
  
  // 颜色选择逻辑
  const colorOptions = document.querySelectorAll('.color-option');
  console.log('找到颜色选项数量:', colorOptions.length);
  
  colorOptions.forEach(option => {
    option.addEventListener('click', function() {
      const color = this.getAttribute('data-color');
      console.log('颜色被选择:', color);
      colorOptions.forEach(opt => opt.classList.remove('selected'));
      this.classList.add('selected');
      
      // 保存颜色选择
      chrome.storage.local.set({ currentColor: color }, function() {
        console.log('颜色已保存:', color);
      });
      
      // 自动切换颜色
      switchToColor(color);
    });
  });
  
  // 开始标注
  document.getElementById('start-annotation').addEventListener('click', function() {
    console.log('开始标注按钮被点击');
    
    chrome.storage.local.get(['currentTool', 'currentColor'], function(result) {
      const tool = result.currentTool || 'pen-tool';
      const color = result.currentColor || '#FF0000';
      console.log('使用工具:', tool, '颜色:', color);
      
      chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs && tabs[0]) {
          console.log('发送消息到标签页:', tabs[0].id);
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'startAnnotation',
            tool: tool,
            color: color
          }, function(response) {
            console.log('收到响应:', response);
            if (chrome.runtime.lastError) {
              console.error('发送消息错误:', chrome.runtime.lastError.message);
              showErrorMessage('无法启动标注模式，请刷新页面后重试');
            } else if (response && response.success) {
              console.log('标注模式启动成功');
              // 标注模式启动后，不立即关闭窗口，让用户可以继续切换工具
              showSuccessMessage('标注模式已启动');
            }
          });
        } else {
          console.error('无法获取当前标签页');
          showErrorMessage('无法获取当前标签页');
        }
      });
    });
  });
  
  // 显示成功消息
  function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
      position: fixed;
      top: 10px;
      left: 10px;
      right: 10px;
      background-color: #4caf50;
      color: white;
      padding: 10px;
      border-radius: 4px;
      z-index: 1000;
      font-size: 12px;
    `;
    successDiv.textContent = message;
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
      if (successDiv.parentNode) {
        successDiv.parentNode.removeChild(successDiv);
      }
    }, 2000);
  }
  
  // 清除所有标注
  document.getElementById('clear-annotations').addEventListener('click', function() {
    console.log('清除标注按钮被点击');
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      if (tabs && tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'clearAnnotations' }, function(response) {
          console.log('清除标注响应:', response);
          if (chrome.runtime.lastError) {
            console.error('清除标注错误:', chrome.runtime.lastError.message);
            showErrorMessage('清除标注失败，请重试');
          } else if (response && response.success) {
            console.log('标注清除成功');
          }
        });
      } else {
        showErrorMessage('无法获取当前标签页');
      }
    });
  });
  
  
  
  // 初始化时读取存储的设置
  chrome.storage.local.get(['currentTool', 'currentColor'], function(result) {
    console.log('读取存储设置:', result);
    
    if (result.currentTool) {
      toolButtons.forEach(btn => {
        btn.classList.toggle('selected', btn.id === result.currentTool);
      });
    }
    
    if (result.currentColor) {
      colorOptions.forEach(opt => {
        opt.classList.toggle('selected', opt.getAttribute('data-color') === result.currentColor);
      });
    }
  });
});