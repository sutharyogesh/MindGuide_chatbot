// Chat Interface JavaScript
let currentUser = null;
let chatHistory = [];
let isTyping = false;
let currentLanguage = 'en';

// Language translations
const translations = {
    en: {
        typeMessage: "Type your message...",
        send: "Send",
        online: "Online",
        typing: "typing...",
        quickReplies: [
            "I'm feeling anxious",
            "I need help with stress",
            "Tell me about mindfulness",
            "I want to track my mood"
        ],
        crisis: {
            title: "🚨 Crisis Resources",
            description: "If you're experiencing a mental health crisis, please reach out to these resources:",
            resources: [
                { name: "National Suicide Prevention Lifeline", number: "988" },
                { name: "Crisis Text Line", number: "Text HOME to 741741" },
                { name: "SAMHSA National Helpline", number: "1-800-662-4357" }
            ]
        }
    },
    es: {
        typeMessage: "Escribe tu mensaje...",
        send: "Enviar",
        online: "En línea",
        typing: "escribiendo...",
        quickReplies: [
            "Me siento ansioso",
            "Necesito ayuda con el estrés",
            "Cuéntame sobre la atención plena",
            "Quiero registrar mi estado de ánimo"
        ],
        crisis: {
            title: "🚨 Recursos de Crisis",
            description: "Si estás experimentando una crisis de salud mental, comunícate con estos recursos:",
            resources: [
                { name: "Línea Nacional de Prevención del Suicidio", number: "988" },
                { name: "Línea de Texto de Crisis", number: "Envía HOME al 741741" },
                { name: "Línea de Ayuda Nacional de SAMHSA", number: "1-800-662-4357" }
            ]
        }
    },
    fr: {
        typeMessage: "Tapez votre message...",
        send: "Envoyer",
        online: "En ligne",
        typing: "écriture...",
        quickReplies: [
            "Je me sens anxieux",
            "J'ai besoin d'aide avec le stress",
            "Parlez-moi de la pleine conscience",
            "Je veux suivre mon humeur"
        ],
        crisis: {
            title: "🚨 Ressources de Crise",
            description: "Si vous vivez une crise de santé mentale, veuillez contacter ces ressources:",
            resources: [
                { name: "Ligne de prévention du suicide nationale", number: "988" },
                { name: "Ligne de texte de crise", number: "Textez HOME au 741741" },
                { name: "Ligne d'aide nationale de la SAMHSA", number: "1-800-662-4357" }
            ]
        }
    }
};

// Initialize chat interface
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeChat();
    setupEventListeners();
    loadChatHistory();
    updateLanguage();
});

// Check authentication status
function checkAuthentication() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // Verify token is valid
    fetch('/api/auth/verify', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (!data.valid) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        } else {
            currentUser = data.user;
            updateUserInfo();
        }
    })
    .catch(error => {
        console.error('Authentication check failed:', error);
        localStorage.removeItem('token');
        window.location.href = '/login';
    });
}

// Update user information in UI
function updateUserInfo() {
    if (currentUser) {
        const userName = document.getElementById('userName');
        const userEmail = document.getElementById('userEmail');
        if (userName) userName.textContent = `${currentUser.first_name} ${currentUser.last_name}`;
        if (userEmail) userEmail.textContent = currentUser.email;
    }
}

// Initialize chat interface
function initializeChat() {
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const quickReplies = document.getElementById('quickReplies');

    if (chatMessages) {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    if (chatInput) {
        chatInput.placeholder = translations[currentLanguage].typeMessage;
    }

    // Add quick reply buttons
    if (quickReplies) {
        quickReplies.innerHTML = '';
        translations[currentLanguage].quickReplies.forEach(reply => {
            const button = document.createElement('button');
            button.className = 'quick-reply';
            button.textContent = reply;
            button.onclick = () => sendQuickReply(reply);
            quickReplies.appendChild(button);
        });
    }
}

// Setup event listeners
function setupEventListeners() {
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const chatForm = document.getElementById('chatForm');
    const logoutBtn = document.getElementById('logoutBtn');
    const themeToggle = document.getElementById('themeToggle');
    const languageSelector = document.getElementById('languageSelector');
    const crisisModal = document.getElementById('crisisModal');

    if (chatForm) {
        chatForm.addEventListener('submit', handleSendMessage);
    }

    if (chatInput) {
        chatInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(e);
            }
        });

        chatInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    if (languageSelector) {
        languageSelector.addEventListener('change', changeLanguage);
    }

    // Crisis modal event listeners
    const crisisBtn = document.getElementById('crisisBtn');
    if (crisisBtn) {
        crisisBtn.addEventListener('click', showCrisisModal);
    }

    const crisisModalElement = document.getElementById('crisisModal');
    if (crisisModalElement) {
        crisisModalElement.addEventListener('hidden.bs.modal', function() {
            // Modal hidden callback
        });
    }
}

// Handle send message
function handleSendMessage(e) {
    e.preventDefault();
    
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (!message || isTyping) return;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Clear input
    chatInput.value = '';
    chatInput.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Send message to backend
    sendMessageToBackend(message);
}

// Send message to backend
function sendMessageToBackend(message) {
    const token = localStorage.getItem('token');
    
    fetch('/api/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            message: message,
            language: currentLanguage
        })
    })
    .then(response => response.json())
    .then(data => {
        hideTypingIndicator();
        if (data.response) {
            addMessage(data.response, 'bot');
            
            // Save to chat history
            chatHistory.push({
                message: message,
                response: data.response,
                timestamp: new Date().toISOString()
            });
            
            // Check for crisis keywords
            if (containsCrisisKeywords(message)) {
                showCrisisModal();
            }
        } else if (data.error) {
            addMessage("I'm sorry, I encountered an error. Please try again.", 'bot');
        }
    })
    .catch(error => {
        hideTypingIndicator();
        console.error('Chat error:', error);
        addMessage("I'm sorry, I'm having trouble connecting. Please try again in a moment.", 'bot');
    });
}

// Add message to chat
function addMessage(text, sender) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const avatar = sender === 'user' ? '👤' : '🤖';
    const avatarClass = sender === 'user' ? 'user' : 'bot';
    
    messageDiv.innerHTML = `
        <div class="message-avatar ${avatarClass}">${avatar}</div>
        <div class="message-content">
            ${text}
            <div class="message-time">${timeString}</div>
        </div>
    `;
    
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    isTyping = true;
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.style.display = 'block';
        scrollToBottom();
    }
}

// Hide typing indicator
function hideTypingIndicator() {
    isTyping = false;
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.style.display = 'none';
    }
}

// Scroll to bottom of chat
function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }
}

// Send quick reply
function sendQuickReply(text) {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.value = text;
        chatInput.focus();
        
        // Auto-send after a short delay
        setTimeout(() => {
            const event = new Event('submit');
            document.getElementById('chatForm').dispatchEvent(event);
        }, 500);
    }
}

// Load chat history
function loadChatHistory() {
    const token = localStorage.getItem('token');
    
    fetch('/api/chat/history', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        if (data.history) {
            chatHistory = data.history;
            displayChatHistory();
        }
    })
    .catch(error => {
        console.error('Failed to load chat history:', error);
    });
}

// Display chat history
function displayChatHistory() {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages || chatHistory.length === 0) return;
    
    chatMessages.innerHTML = '';
    
    chatHistory.forEach(entry => {
        addMessage(entry.message, 'user');
        addMessage(entry.response, 'bot');
    });
}

// Check for crisis keywords
function containsCrisisKeywords(message) {
    const crisisKeywords = [
        'suicide', 'kill myself', 'end my life', 'want to die',
        'self harm', 'cutting', 'overdose', 'suicidal'
    ];
    
    const lowerMessage = message.toLowerCase();
    return crisisKeywords.some(keyword => lowerMessage.includes(keyword));
}

// Show crisis modal
function showCrisisModal() {
    const crisisModal = new bootstrap.Modal(document.getElementById('crisisModal'));
    const modalTitle = document.querySelector('#crisisModal .modal-title');
    const modalDescription = document.querySelector('#crisisModal .modal-body p');
    const crisisResources = document.getElementById('crisisResources');
    
    const t = translations[currentLanguage].crisis;
    modalTitle.textContent = t.title;
    modalDescription.textContent = t.description;
    
    if (crisisResources) {
        crisisResources.innerHTML = '';
        t.resources.forEach(resource => {
            const li = document.createElement('li');
            li.innerHTML = `
                <strong>${resource.name}:</strong> ${resource.number}
            `;
            crisisResources.appendChild(li);
        });
    }
    
    crisisModal.show();
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('token');
    window.location.href = '/login';
}

// Toggle theme
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme toggle icon
    const themeIcon = document.querySelector('#themeToggle i');
    if (themeIcon) {
        themeIcon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Change language
function changeLanguage(e) {
    currentLanguage = e.target.value;
    localStorage.setItem('language', currentLanguage);
    updateLanguage();
}

// Update language in UI
function updateLanguage() {
    const chatInput = document.getElementById('chatInput');
    const sendButton = document.getElementById('sendButton');
    const statusText = document.querySelector('.status-indicator span:last-child');
    const typingText = document.querySelector('.typing-indicator span:last-child');
    
    if (chatInput) {
        chatInput.placeholder = translations[currentLanguage].typeMessage;
    }
    
    if (statusText) {
        statusText.textContent = translations[currentLanguage].online;
    }
    
    if (typingText) {
        typingText.textContent = translations[currentLanguage].typing;
    }
    
    // Update quick replies
    const quickReplies = document.getElementById('quickReplies');
    if (quickReplies) {
        quickReplies.innerHTML = '';
        translations[currentLanguage].quickReplies.forEach(reply => {
            const button = document.createElement('button');
            button.className = 'quick-reply';
            button.textContent = reply;
            button.onclick = () => sendQuickReply(reply);
            quickReplies.appendChild(button);
        });
    }
}

// Export chat history
function exportChatHistory() {
    const data = {
        user: currentUser,
        history: chatHistory,
        exportedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Load saved preferences
function loadPreferences() {
    const savedTheme = localStorage.getItem('theme');
    const savedLanguage = localStorage.getItem('language');
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
    
    if (savedLanguage) {
        currentLanguage = savedLanguage;
        const languageSelector = document.getElementById('languageSelector');
        if (languageSelector) {
            languageSelector.value = savedLanguage;
        }
    }
}

// Initialize preferences on page load
loadPreferences();