(function() {
  console.log('屏幕标注助手: 内容脚本开始执行');
  
  let isAnnotating = false;
  let currentTool = 'pen-tool';
  let currentColor = '#FF0000';
  let annotationCanvas = null;
  let canvasContext = null;
  let isDrawing = false;
  let startX, startY;
  let annotations = [];
  let textMoveHandlers = []; // 存储文本移动处理器

  // 添加文本交互处理器（移动和缩放）
  function addTextInteractionHandler(textAnnotation) {
    let isDraggingText = false;
    let isResizing = false;
    let dragStartX, dragStartY;
    let resizeStartY;
    let originalFontSize;
    
    function handleTextMouseDown(e) {
      if (!isAnnotating || currentTool !== 'text-tool') return;
      
      const rect = annotationCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      // 检查是否点击在文本区域
      const lines = textAnnotation.text.split('\n');
      canvasContext.font = `bold ${textAnnotation.fontSize}px Arial`;
      const textWidth = Math.max(...lines.map(line => canvasContext.measureText(line).width));
      const textHeight = lines.length * (textAnnotation.fontSize + 4);
      
      // 检查是否点击在缩放控制区域（右下角小方块）
      const resizeHandleSize = 10;
      const resizeHandleX = textAnnotation.x + textWidth + 5;
      const resizeHandleY = textAnnotation.y + textHeight - 15;
      
      if (mouseX >= resizeHandleX && mouseX <= resizeHandleX + resizeHandleSize &&
          mouseY >= resizeHandleY && mouseY <= resizeHandleY + resizeHandleSize) {
        // 开始缩放
        isResizing = true;
        resizeStartY = mouseY;
        originalFontSize = textAnnotation.fontSize;
        e.preventDefault();
        e.stopPropagation();
      } else if (mouseX >= textAnnotation.x - 5 && mouseX <= textAnnotation.x + textWidth + 5 &&
                 mouseY >= textAnnotation.y - 20 && mouseY <= textAnnotation.y + textHeight - 10) {
        // 开始拖动
        isDraggingText = true;
        dragStartX = mouseX - textAnnotation.x;
        dragStartY = mouseY - textAnnotation.y;
        e.preventDefault();
        e.stopPropagation();
      }
    }
    
    function handleTextMouseMove(e) {
      if (!isDraggingText && !isResizing) {
        // 更新光标样式
        const rect = annotationCanvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        if (isMouseOnResizeHandle(mouseX, mouseY, textAnnotation)) {
          annotationCanvas.style.cursor = 'nw-resize';
        } else {
          const lines = textAnnotation.text.split('\n');
          canvasContext.font = `bold ${textAnnotation.fontSize}px Arial`;
          const textWidth = Math.max(...lines.map(line => canvasContext.measureText(line).width));
          const textHeight = lines.length * (textAnnotation.fontSize + 4);
          
          if (mouseX >= textAnnotation.x - 5 && mouseX <= textAnnotation.x + textWidth + 5 &&
              mouseY >= textAnnotation.y - 20 && mouseY <= textAnnotation.y + textHeight - 10) {
            annotationCanvas.style.cursor = 'move';
          } else {
            annotationCanvas.style.cursor = 'text';
          }
        }
        return;
      }
      
      const rect = annotationCanvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      if (isDraggingText) {
        // 移动文本
        textAnnotation.x = mouseX - dragStartX;
        textAnnotation.y = mouseY - dragStartY;
      } else if (isResizing) {
        // 缩放文本
        const deltaY = mouseY - resizeStartY;
        const newFontSize = Math.max(8, Math.min(72, originalFontSize + deltaY * 0.5));
        textAnnotation.fontSize = newFontSize;
      }
      
      redrawCanvas();
      e.preventDefault();
    }
    
    function handleTextMouseUp(e) {
      if (isDraggingText || isResizing) {
        isDraggingText = false;
        isResizing = false;
        // 恢复默认光标
        updateCursorStyle();
        e.preventDefault();
      }
    }
    
    // 存储处理器以便后续移除
    const handlers = {
      mousedown: handleTextMouseDown,
      mousemove: handleTextMouseMove,
      mouseup: handleTextMouseUp
    };
    
    textMoveHandlers.push(handlers);
    
    // 添加事件监听器
    annotationCanvas.addEventListener('mousedown', handleTextMouseDown);
    annotationCanvas.addEventListener('mousemove', handleTextMouseMove);
    annotationCanvas.addEventListener('mouseup', handleTextMouseUp);
  }

  // 创建标注画布
  function createAnnotationCanvas() {
    console.log('尝试创建标注画布');
    if (annotationCanvas) {
      console.log('标注画布已存在，不需要重新创建');
      return;
    }

    try {
      // 移除可能存在的旧画布
      const oldCanvas = document.getElementById('annotation-canvas');
      if (oldCanvas) {
        console.log('移除旧画布');
        oldCanvas.parentNode.removeChild(oldCanvas);
      }
      
      annotationCanvas = document.createElement('canvas');
      annotationCanvas.id = 'annotation-canvas';
      annotationCanvas.style.position = 'fixed';
      annotationCanvas.style.top = '0';
      annotationCanvas.style.left = '0';
      annotationCanvas.style.width = '100vw';
      annotationCanvas.style.height = '100vh';
      annotationCanvas.style.pointerEvents = 'auto';
      annotationCanvas.style.zIndex = '999999';
      annotationCanvas.style.cursor = 'crosshair';
      
      // 确保画布透明
      annotationCanvas.style.background = 'transparent';
      
      // 设置画布实际尺寸
      annotationCanvas.width = window.innerWidth;
      annotationCanvas.height = window.innerHeight;
      
      document.body.appendChild(annotationCanvas);
      canvasContext = annotationCanvas.getContext('2d');
      
      // 添加事件监听器
      addCanvasEventListeners();
      
      // 设置初始光标样式
      updateCursorStyle();
      
      console.log('屏幕标注助手: 标注画布已创建');
    } catch (error) {
      console.error('屏幕标注助手: 创建画布失败', error);
    }
  }

  // 移除标注画布
  function removeAnnotationCanvas() {
    if (annotationCanvas) {
      // 移除所有文本移动处理器
      textMoveHandlers.forEach(handlers => {
        annotationCanvas.removeEventListener('mousedown', handlers.mousedown);
        annotationCanvas.removeEventListener('mousemove', handlers.mousemove);
        annotationCanvas.removeEventListener('mouseup', handlers.mouseup);
      });
      textMoveHandlers = [];
      
      document.body.removeChild(annotationCanvas);
      annotationCanvas = null;
      canvasContext = null;
    }
  }

  // 添加画布事件监听器
  function addCanvasEventListeners() {
    annotationCanvas.addEventListener('mousedown', handleMouseDown);
    annotationCanvas.addEventListener('mousemove', handleMouseMove);
    annotationCanvas.addEventListener('mouseup', handleMouseUp);
    
    // 只为文本工具添加点击事件监听器
    annotationCanvas.addEventListener('click', handleClick);
  }

  // 处理鼠标按下事件
  function handleMouseDown(e) {
    if (!isAnnotating) return;
    
    // 文本工具不处理鼠标按下事件
    if (currentTool === 'text-tool') return;
    
    e.preventDefault();
    isDrawing = true;
    const rect = annotationCanvas.getBoundingClientRect();
    startX = e.clientX - rect.left;
    startY = e.clientY - rect.top;
    
    if (currentTool === 'pen-tool') {
      canvasContext.globalCompositeOperation = 'source-over';
      canvasContext.beginPath();
      canvasContext.moveTo(startX, startY);
      canvasContext.strokeStyle = currentColor;
      canvasContext.lineWidth = 4;
      canvasContext.lineCap = 'round';
      canvasContext.lineJoin = 'round';
      canvasContext.globalAlpha = 1.0;
    }
  }

  // 处理鼠标移动事件
  function handleMouseMove(e) {
    if (!isAnnotating || !isDrawing) return;
    
    // 文本工具不处理鼠标移动事件
    if (currentTool === 'text-tool') return;
    
    e.preventDefault();
    const rect = annotationCanvas.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;
    
    if (currentTool === 'pen-tool') {
      canvasContext.lineTo(currentX, currentY);
      canvasContext.stroke();
      canvasContext.beginPath();
      canvasContext.moveTo(currentX, currentY);
    } else if (currentTool === 'rectangle-tool') {
      // 清除画布并重绘所有已有标注
      redrawCanvas();
      // 绘制当前矩形
      canvasContext.save();
      canvasContext.strokeStyle = currentColor;
      canvasContext.lineWidth = 3;
      canvasContext.setLineDash([]);
      canvasContext.globalAlpha = 1.0;
      canvasContext.strokeRect(startX, startY, currentX - startX, currentY - startY);
      canvasContext.restore();
    } else if (currentTool === 'arrow-tool') {
      // 清除画布并重绘所有已有标注
      redrawCanvas();
      // 绘制箭头
      drawArrow(startX, startY, currentX, currentY);
    }
  }

  // 处理鼠标抬起事件
  function handleMouseUp(e) {
    if (!isAnnotating || !isDrawing) return;
    
    // 文本工具不处理鼠标抬起事件
    if (currentTool === 'text-tool') return;
    
    isDrawing = false;
    const rect = annotationCanvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;
    
    // 保存标注到数组
    const annotation = {
      tool: currentTool,
      color: currentColor,
      startX: startX,
      startY: startY,
      endX: endX,
      endY: endY
    };
    
    // 只有在实际绘制了内容时才保存
    if (Math.abs(endX - startX) > 2 || Math.abs(endY - startY) > 2 || currentTool === 'pen-tool') {
      annotations.push(annotation);
      console.log('标注已保存:', annotation);
    }
  }

  // 处理点击事件（用于文本工具）
  function handleClick(e) {
    if (!isAnnotating) return;
    
    // 只有文本工具才处理点击事件
    if (currentTool === 'text-tool') {
      const rect = annotationCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      // 检查是否点击在现有文本上
      let clickedOnExistingText = false;
      for (let annotation of annotations) {
        if (annotation.tool === 'text-tool' && annotation.movable) {
          const lines = annotation.text.split('\n');
          canvasContext.font = `bold ${annotation.fontSize || 18}px Arial`;
          const textWidth = Math.max(...lines.map(line => canvasContext.measureText(line).width));
          const textHeight = lines.length * ((annotation.fontSize || 18) + 4);
          
          if (x >= annotation.x - 5 && x <= annotation.x + textWidth + 15 &&
              y >= annotation.y - 20 && y <= annotation.y + textHeight - 10) {
            clickedOnExistingText = true;
            break;
          }
        }
      }
      
      // 只有在没有点击现有文本时才创建新的文本输入框
      if (!clickedOnExistingText) {
        e.stopPropagation();
        createDraggableTextInput(x, y);
      }
    }
    // 其他工具不处理点击事件，避免干扰
  }
  
  // 创建可拖动的文本输入框
  function createDraggableTextInput(x, y) {
    // 创建输入框容器
    const textContainer = document.createElement('div');
    textContainer.className = 'annotation-text-input-container';
    textContainer.style.position = 'fixed';
    textContainer.style.left = x + 'px';
    textContainer.style.top = y + 'px';
    textContainer.style.zIndex = '1000000';
    textContainer.style.padding = '10px';
    textContainer.style.backgroundColor = 'white';
    textContainer.style.border = '2px solid ' + currentColor;
    textContainer.style.borderRadius = '5px';
    textContainer.style.boxShadow = '0 2px 10px rgba(0,0,0,0.3)';
    textContainer.style.cursor = 'move';
    
    // 创建文本输入框
    const textInput = document.createElement('textarea');
    textInput.placeholder = '在此输入文本...';
    textInput.style.width = '200px';
    textInput.style.minHeight = '60px';
    textInput.style.border = 'none';
    textInput.style.outline = 'none';
    textInput.style.resize = 'none';
    textInput.style.fontFamily = 'Arial';
    textInput.style.fontSize = '16px';
    textInput.style.color = currentColor;
    textInput.style.cursor = 'text';
    
    // 创建按钮容器
    const buttonContainer = document.createElement('div');
    buttonContainer.style.marginTop = '5px';
    buttonContainer.style.display = 'flex';
    buttonContainer.style.gap = '5px';
    
    // 确认按钮
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = '确认';
    confirmBtn.style.flex = '1';
    confirmBtn.style.padding = '5px';
    confirmBtn.style.backgroundColor = '#4285f4';
    confirmBtn.style.color = 'white';
    confirmBtn.style.border = 'none';
    confirmBtn.style.borderRadius = '3px';
    confirmBtn.style.cursor = 'pointer';
    
    // 取消按钮
    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = '取消';
    cancelBtn.style.flex = '1';
    cancelBtn.style.padding = '5px';
    cancelBtn.style.backgroundColor = '#ccc';
    cancelBtn.style.color = '#333';
    cancelBtn.style.border = 'none';
    cancelBtn.style.borderRadius = '3px';
    cancelBtn.style.cursor = 'pointer';
    
    buttonContainer.appendChild(confirmBtn);
    buttonContainer.appendChild(cancelBtn);
    textContainer.appendChild(textInput);
    textContainer.appendChild(buttonContainer);
    document.body.appendChild(textContainer);
    
    // 拖动功能
    let isDragging = false;
    let dragStartX, dragStartY, containerStartX, containerStartY;
    
    textContainer.addEventListener('mousedown', function(e) {
      if (e.target === textInput) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      containerStartX = parseInt(textContainer.style.left);
      containerStartY = parseInt(textContainer.style.top);
    });
    
    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStartX;
      const deltaY = e.clientY - dragStartY;
      textContainer.style.left = (containerStartX + deltaX) + 'px';
      textContainer.style.top = (containerStartY + deltaY) + 'px';
    });
    
    document.addEventListener('mouseup', function() {
      isDragging = false;
    });
    
    // 确认按钮点击事件
    confirmBtn.addEventListener('click', function() {
      const text = textInput.value.trim();
      if (text) {
        const finalX = parseInt(textContainer.style.left);
        const finalY = parseInt(textContainer.style.top) + 20;
        
        canvasContext.fillStyle = currentColor;
        canvasContext.font = 'bold 18px Arial';
        
        // 支持多行文本
        const lines = text.split('\n');
        lines.forEach((line, index) => {
          canvasContext.fillText(line, finalX, finalY + (index * 22));
        });
        
        // 保存文本标注（可移动和缩放）
        const textAnnotation = {
          tool: 'text-tool',
          color: currentColor,
          x: finalX,
          y: finalY,
          text: text,
          movable: true,
          fontSize: 18, // 默认字体大小
          id: Date.now() // 添加唯一ID
        };
        annotations.push(textAnnotation);
        
        // 添加文本交互功能
        addTextInteractionHandler(textAnnotation);
      }
      document.body.removeChild(textContainer);
    });
    
    // 取消按钮点击事件
    cancelBtn.addEventListener('click', function() {
      document.body.removeChild(textContainer);
    });
    
    // 自动聚焦到输入框
    textInput.focus();
  }

  // 绘制箭头
  function drawArrow(fromX, fromY, toX, toY) {
    if (!canvasContext) return;
    
    const headLength = 20;
    const angle = Math.atan2(toY - fromY, toX - fromX);
    
    canvasContext.save();
    canvasContext.strokeStyle = currentColor;
    canvasContext.fillStyle = currentColor;
    canvasContext.lineWidth = 3;
    canvasContext.lineCap = 'round';
    canvasContext.lineJoin = 'round';
    canvasContext.setLineDash([]);
    canvasContext.globalAlpha = 1.0;
    
    // 绘制箭头主体线条
    canvasContext.beginPath();
    canvasContext.moveTo(fromX, fromY);
    canvasContext.lineTo(toX, toY);
    canvasContext.stroke();
    
    // 绘制箭头头部
    canvasContext.beginPath();
    canvasContext.moveTo(toX, toY);
    canvasContext.lineTo(
      toX - headLength * Math.cos(angle - Math.PI / 6), 
      toY - headLength * Math.sin(angle - Math.PI / 6)
    );
    canvasContext.lineTo(
      toX - headLength * Math.cos(angle + Math.PI / 6), 
      toY - headLength * Math.sin(angle + Math.PI / 6)
    );
    canvasContext.closePath();
    canvasContext.fill();
    
    canvasContext.restore();
  }

  // 重绘画布
  function redrawCanvas() {
    if (!canvasContext) return;
    
    canvasContext.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
    
    annotations.forEach(annotation => {
      canvasContext.save();
      
      if (annotation.tool === 'rectangle-tool') {
        canvasContext.strokeStyle = annotation.color;
        canvasContext.lineWidth = 3;
        canvasContext.setLineDash([]);
        canvasContext.globalAlpha = 1.0;
        canvasContext.strokeRect(annotation.startX, annotation.startY, 
          annotation.endX - annotation.startX, annotation.endY - annotation.startY);
      } else if (annotation.tool === 'arrow-tool') {
        const tempColor = currentColor;
        currentColor = annotation.color;
        drawArrow(annotation.startX, annotation.startY, annotation.endX, annotation.endY);
        currentColor = tempColor;
      } else if (annotation.tool === 'text-tool') {
        canvasContext.fillStyle = annotation.color;
        canvasContext.font = `bold ${annotation.fontSize || 18}px Arial`;
        canvasContext.globalAlpha = 1.0;
        
        // 支持多行文本重绘
        const lines = annotation.text.split('\n');
        const lineHeight = (annotation.fontSize || 18) + 4;
        lines.forEach((line, index) => {
          canvasContext.fillText(line, annotation.x, annotation.y + (index * lineHeight));
        });
        
        // 如果是可移动的文本，添加边框和缩放控制
        if (annotation.movable) {
          canvasContext.strokeStyle = annotation.color;
          canvasContext.lineWidth = 1;
          canvasContext.setLineDash([5, 5]);
          const textWidth = Math.max(...lines.map(line => canvasContext.measureText(line).width));
          const textHeight = lines.length * lineHeight;
          
          // 绘制边框
          canvasContext.strokeRect(annotation.x - 5, annotation.y - 20, textWidth + 10, textHeight + 10);
          
          // 绘制缩放控制点（右下角小方块）
          canvasContext.setLineDash([]);
          canvasContext.fillStyle = annotation.color;
          const resizeHandleSize = 8;
          const resizeHandleX = annotation.x + textWidth + 5;
          const resizeHandleY = annotation.y + textHeight - 15;
          canvasContext.fillRect(resizeHandleX, resizeHandleY, resizeHandleSize, resizeHandleSize);
          
          // 绘制缩放控制点边框
          canvasContext.strokeStyle = '#ffffff';
          canvasContext.lineWidth = 1;
          canvasContext.strokeRect(resizeHandleX, resizeHandleY, resizeHandleSize, resizeHandleSize);
        }
      }
      
      canvasContext.restore();
    });
  }

  // 清除所有标注
  function clearAnnotations() {
    annotations = [];
    
    // 清除所有文本移动处理器
    if (annotationCanvas) {
      textMoveHandlers.forEach(handlers => {
        annotationCanvas.removeEventListener('mousedown', handlers.mousedown);
        annotationCanvas.removeEventListener('mousemove', handlers.mousemove);
        annotationCanvas.removeEventListener('mouseup', handlers.mouseup);
      });
      textMoveHandlers = [];
    }
    
    if (canvasContext) {
      canvasContext.clearRect(0, 0, annotationCanvas.width, annotationCanvas.height);
    }
  }

  

  // ESC键退出标注模式的处理函数
  function handleEscapeKey(e) {
    if (e.key === 'Escape' && isAnnotating) {
      isAnnotating = false;
      removeAnnotationCanvas();
      // 显示提示消息
      showMessage('已退出标注模式');
    }
  }

  // 更新光标样式
  function updateCursorStyle() {
    if (!annotationCanvas) return;
    
    switch (currentTool) {
      case 'pen-tool':
        annotationCanvas.style.cursor = 'crosshair';
        break;
      case 'rectangle-tool':
        annotationCanvas.style.cursor = 'crosshair';
        break;
      case 'arrow-tool':
        annotationCanvas.style.cursor = 'crosshair';
        break;
      case 'text-tool':
        annotationCanvas.style.cursor = 'text';
        break;
      default:
        annotationCanvas.style.cursor = 'crosshair';
    }
  }
  
  // 检查鼠标是否在文本缩放控制点上
  function isMouseOnResizeHandle(mouseX, mouseY, textAnnotation) {
    if (!textAnnotation.movable) return false;
    
    const lines = textAnnotation.text.split('\n');
    canvasContext.font = `bold ${textAnnotation.fontSize || 18}px Arial`;
    const textWidth = Math.max(...lines.map(line => canvasContext.measureText(line).width));
    const textHeight = lines.length * ((textAnnotation.fontSize || 18) + 4);
    
    const resizeHandleSize = 8;
    const resizeHandleX = textAnnotation.x + textWidth + 5;
    const resizeHandleY = textAnnotation.y + textHeight - 15;
    
    return mouseX >= resizeHandleX && mouseX <= resizeHandleX + resizeHandleSize &&
           mouseY >= resizeHandleY && mouseY <= resizeHandleY + resizeHandleSize;
  }
  
  // 获取工具名称
  function getToolName(toolId) {
    const toolNames = {
      'pen-tool': '画笔工具',
      'rectangle-tool': '矩形工具',
      'arrow-tool': '箭头工具',
      'text-tool': '文字工具'
    };
    return toolNames[toolId] || '未知工具';
  }

  // 显示提示消息
  function showMessage(text) {
    const message = document.createElement('div');
    message.className = 'annotation-message';
    message.textContent = text;
    document.body.appendChild(message);
    
    setTimeout(() => {
      if (message.parentNode) {
        message.parentNode.removeChild(message);
      }
    }, 3000);
  }

  // 监听来自popup的消息
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('收到消息:', request);
    if (request.action === 'startAnnotation') {
      console.log('开始标注', request.tool, request.color);
      isAnnotating = true;
      currentTool = request.tool;
      currentColor = request.color;
      createAnnotationCanvas();
      
      // 添加ESC键退出标注模式
      document.addEventListener('keydown', handleEscapeKey);
      
      // 显示提示消息
      showMessage('标注模式已启动，按 ESC 键退出');
      
      sendResponse({success: true});
    } else if (request.action === 'switchTool') {
      console.log('切换工具:', request.tool);
      currentTool = request.tool;
      
      // 如果标注模式已启动，更新光标样式
      if (isAnnotating && annotationCanvas) {
        updateCursorStyle();
        showMessage('已切换到 ' + getToolName(request.tool));
      }
      
      sendResponse({success: true});
    } else if (request.action === 'switchColor') {
      console.log('切换颜色:', request.color);
      currentColor = request.color;
      
      // 如果标注模式已启动，显示颜色切换提示
      if (isAnnotating) {
        showMessage('已切换颜色');
      }
      
      sendResponse({success: true});
    } else if (request.action === 'toggleAnnotation') {
      console.log('切换标注模式');
      // 切换标注模式
      if (isAnnotating) {
        isAnnotating = false;
        removeAnnotationCanvas();
        document.removeEventListener('keydown', handleEscapeKey);
        showMessage('已退出标注模式');
      } else {
        isAnnotating = true;
        createAnnotationCanvas();
        document.addEventListener('keydown', handleEscapeKey);
        showMessage('标注模式已启动，按 ESC 键退出');
      }
      sendResponse({success: true});
    } else if (request.action === 'clearAnnotations') {
      console.log('清除所有标注');
      clearAnnotations();
      showMessage('已清除所有标注');
      sendResponse({success: true});
    }
    return true; // 保持消息通道开放
  });

  console.log('屏幕标注助手: 内容脚本设置完成');

  // 窗口大小改变时调整画布大小
  window.addEventListener('resize', function() {
    if (annotationCanvas) {
      annotationCanvas.width = window.innerWidth;
      annotationCanvas.height = window.innerHeight;
      redrawCanvas();
    }
  });
  
  // 初始化：检查是否有保存的标注状态
  chrome.storage.local.get(['isAnnotatingActive'], function(result) {
    if (result.isAnnotatingActive) {
      // 如果之前是标注状态，自动恢复
      isAnnotating = true;
      createAnnotationCanvas();
      document.addEventListener('keydown', handleEscapeKey);
    }
  });
  
  console.log('屏幕标注助手: 内容脚本已加载');
})();