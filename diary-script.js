// 全局变量
let diaryDB = [];
const today = new Date().toISOString().split('T')[0]; // 格式：YYYY-MM-DD
let selectedAnimals = [];

// 动物列表（使用emoji表示）
const animals = [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
    '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔',
    '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉'
];

// 存储键名
const STORAGE_KEY = 'selectedAnimals';

// 保存数据的函数
function saveData(key, data) {
    try {
        // 尝试使用localStorage
        if (isLocalStorageAvailable()) {
            localStorage.setItem(key, JSON.stringify(data));
            console.log('数据保存到localStorage');
            return true;
        }
        // 尝试使用sessionStorage
        if (isSessionStorageAvailable()) {
            sessionStorage.setItem(key, JSON.stringify(data));
            console.log('数据保存到sessionStorage');
            return true;
        }
        console.error('无法保存数据：存储不可用');
        return false;
    } catch (e) {
        console.error('保存数据失败:', e);
        return false;
    }
}

// 加载数据的函数
function loadData(key) {
    try {
        // 尝试从localStorage加载
        if (isLocalStorageAvailable()) {
            const data = localStorage.getItem(key);
            if (data) {
                console.log('从localStorage加载数据');
                return JSON.parse(data);
            }
        }
        // 尝试从sessionStorage加载
        if (isSessionStorageAvailable()) {
            const data = sessionStorage.getItem(key);
            if (data) {
                console.log('从sessionStorage加载数据');
                return JSON.parse(data);
            }
        }
        console.log('未找到保存的数据');
        return null;
    } catch (e) {
        console.error('加载数据失败:', e);
        return null;
    }
}

// 检查sessionStorage是否可用
function isSessionStorageAvailable() {
    try {
        const test = 'test';
        sessionStorage.setItem(test, test);
        sessionStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

// 初始化
function init() {
    // 检查是否已选择动物
    checkAnimalSelection();
    // 加载数据
    loadFromLocalStorage();
    // 检查今日是否已提交
    checkTodayStatus();
    // 渲染历史日记
    renderDiaryList();
    // 绑定事件
    bindEvents();
}

// 检查动物选择状态
function checkAnimalSelection() {
    const savedAnimals = loadData(STORAGE_KEY);
    if (savedAnimals && savedAnimals.length === 3) {
        // 已选择动物，加载并显示
        selectedAnimals = savedAnimals;
        displaySelectedAnimals();
        console.log('已加载保存的动物选择:', selectedAnimals);
        return;
    }
    // 未选择动物或存储不可用，显示选择模态框
    console.log('未找到保存的动物选择，显示选择模态框');
    showAnimalSelectionModal();
}

// 显示动物选择模态框
function showAnimalSelectionModal() {
    const modal = document.getElementById('animalSelectionModal');
    const animalGrid = document.getElementById('animalGrid');
    const confirmButton = document.getElementById('confirmSelection');
    
    // 清空网格
    animalGrid.innerHTML = '';
    
    // 添加动物选项
    animals.forEach(animal => {
        const animalItem = document.createElement('div');
        animalItem.className = 'animal-item';
        animalItem.textContent = animal;
        animalItem.addEventListener('click', () => toggleAnimalSelection(animal, animalItem));
        animalGrid.appendChild(animalItem);
    });
    
    // 确认按钮事件（先移除旧事件）
    confirmButton.removeEventListener('click', confirmAnimalSelection);
    confirmButton.addEventListener('click', confirmAnimalSelection);
    confirmButton.disabled = true;
    
    // 显示模态框
    modal.style.display = 'flex';
    console.log('显示动物选择模态框');
}

// 切换动物选择状态
function toggleAnimalSelection(animal, element) {
    const index = selectedAnimals.indexOf(animal);
    
    if (index === -1) {
        // 未选择，添加到列表
        if (selectedAnimals.length < 3) {
            selectedAnimals.push(animal);
            element.classList.add('selected');
            console.log('添加动物:', animal, '当前选择:', selectedAnimals);
        }
    } else {
        // 已选择，从列表中移除
        selectedAnimals.splice(index, 1);
        element.classList.remove('selected');
        console.log('移除动物:', animal, '当前选择:', selectedAnimals);
    }
    
    // 更新确认按钮状态
    const confirmButton = document.getElementById('confirmSelection');
    confirmButton.disabled = selectedAnimals.length !== 3;
    console.log('确认按钮状态:', !confirmButton.disabled);
}

// 确认动物选择
function confirmAnimalSelection() {
    if (selectedAnimals.length === 3) {
        // 保存选择
        const saved = saveData(STORAGE_KEY, selectedAnimals);
        console.log('保存动物选择:', saved, selectedAnimals);
        
        // 隐藏模态框
        document.getElementById('animalSelectionModal').style.display = 'none';
        console.log('隐藏选择模态框');
        
        // 显示选中的动物
        displaySelectedAnimals();
        console.log('显示选中的动物');
    }
}

// 检查localStorage是否可用
function isLocalStorageAvailable() {
    try {
        const test = 'test';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

// 显示选中的动物
function displaySelectedAnimals() {
    const container = document.getElementById('selectedAnimals');
    container.innerHTML = '';
    
    selectedAnimals.forEach(animal => {
        const animalDisplay = document.createElement('div');
        animalDisplay.className = 'animal-display';
        animalDisplay.textContent = animal;
        container.appendChild(animalDisplay);
    });
}

// 从本地存储加载数据
function loadFromLocalStorage() {
    const saved = localStorage.getItem('diaryDB');
    if (saved) {
        diaryDB = JSON.parse(saved);
    }
}

// 保存数据到本地存储
function saveToLocalStorage() {
    localStorage.setItem('diaryDB', JSON.stringify(diaryDB));
    localStorage.setItem('lastSubmittedDate', today);
}

// 检查今日是否已提交
function checkTodayStatus() {
    const lastSubmittedDate = localStorage.getItem('lastSubmittedDate');
    const saveButton = document.getElementById('saveButton');
    
    if (lastSubmittedDate === today) {
        // 今日已提交，禁用按钮
        saveButton.disabled = true;
        saveButton.textContent = '今日已珍藏 ✨';
    } else {
        // 今日未提交，启用按钮
        saveButton.disabled = false;
        saveButton.textContent = '珍藏今日';
    }
}

// 绑定事件
function bindEvents() {
    const saveButton = document.getElementById('saveButton');
    saveButton.addEventListener('click', saveDiary);
}

// 保存日记
function saveDiary() {
    const input = document.getElementById('diaryInput');
    const content = input.value.trim();
    
    if (!content) {
        alert('请输入今日的心情哦！');
        return;
    }
    
    // 创建日记对象
    const diary = {
        id: today,
        date: formatDate(new Date()),
        content: content
    };
    
    // 检查是否已存在今日日记（防止重复提交）
    const existingIndex = diaryDB.findIndex(item => item.id === today);
    if (existingIndex !== -1) {
        // 更新现有日记
        diaryDB[existingIndex] = diary;
    } else {
        // 添加新日记
        diaryDB.unshift(diary); // 新日记添加到开头
    }
    
    // 保存到本地存储
    saveToLocalStorage();
    
    // 清空输入框
    input.value = '';
    
    // 禁用按钮
    const saveButton = document.getElementById('saveButton');
    saveButton.disabled = true;
    saveButton.textContent = '今日已珍藏 ✨';
    
    // 显示成功消息
    showSuccessMessage();
    
    // 触发星光特效
    createStarEffect();
    
    // 重新渲染日记列表
    renderDiaryList();
}

// 格式化日期
function formatDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[date.getDay()];
    
    return `${year}年${month}月${day}日 ${weekday}`;
}

// 显示成功消息
function showSuccessMessage() {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = '今日回忆已锁住啦 ✨';
    successMessage.classList.add('show');
    
    // 3秒后隐藏消息
    setTimeout(() => {
        successMessage.classList.remove('show');
    }, 3000);
}

// 创建星光特效
function createStarEffect() {
    const starEffect = document.getElementById('starEffect');
    
    // 清空现有特效
    starEffect.innerHTML = '';
    
    // 创建20个星星
    for (let i = 0; i < 20; i++) {
        const star = document.createElement('div');
        star.className = 'star-particle';
        star.textContent = '✨';
        
        // 随机位置
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 50 + '%';
        
        // 随机延迟
        star.style.animationDelay = Math.random() * 1 + 's';
        
        starEffect.appendChild(star);
    }
    
    // 2秒后清空特效
    setTimeout(() => {
        starEffect.innerHTML = '';
    }, 2000);
}

// 渲染日记列表
function renderDiaryList() {
    const diaryList = document.getElementById('diaryList');
    diaryList.innerHTML = '';
    
    if (diaryDB.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-message';
        emptyMessage.style.textAlign = 'center';
        emptyMessage.style.padding = '40px 20px';
        emptyMessage.style.backgroundColor = 'white';
        emptyMessage.style.borderRadius = '20px';
        emptyMessage.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
        emptyMessage.style.color = 'var(--dark-gray)';
        emptyMessage.style.opacity = '0.7';
        emptyMessage.innerHTML = '还没有回忆呢，开始记录今天吧！\n✨';
        diaryList.appendChild(emptyMessage);
        return;
    }
    
    // 按日期倒序排列（最新在前）
    const sortedDiaryDB = [...diaryDB].sort((a, b) => {
        return new Date(b.id) - new Date(a.id);
    });
    
    // 渲染每个日记卡片
    sortedDiaryDB.forEach((diary, index) => {
        const card = document.createElement('div');
        card.className = 'diary-card';
        card.style.animationDelay = index * 0.1 + 's';
        
        card.innerHTML = `
            <div class="diary-date">${diary.date}</div>
            <div class="diary-content">${diary.content}</div>
        `;
        
        diaryList.appendChild(card);
    });
}

// 初始化应用
init();