// Assessment Forms JavaScript
let currentAssessment = null;
let assessmentStep = 1;
let assessmentData = {};
let currentUser = null;

// Assessment configurations
const assessments = {
    phq9: {
        name: "PHQ-9 Depression Screening",
        description: "Patient Health Questionnaire-9 for depression screening",
        questions: [
            {
                id: "little_interest",
                text: "Over the last 2 weeks, how often have you been bothered by little interest or pleasure in doing things?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "feeling_down",
                text: "Over the last 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "sleep_problems",
                text: "Over the last 2 weeks, how often have you been bothered by trouble falling or staying asleep, or sleeping too much?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "feeling_tired",
                text: "Over the last 2 weeks, how often have you been bothered by feeling tired or having little energy?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "appetite_changes",
                text: "Over the last 2 weeks, how often have you been bothered by poor appetite or overeating?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "feeling_bad",
                text: "Over the last 2 weeks, how often have you been bothered by feeling bad about yourself or that you are a failure or have let yourself or your family down?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "trouble_concentrating",
                text: "Over the last 2 weeks, how often have you been bothered by trouble concentrating on things, such as reading the newspaper or watching television?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "moving_slowly",
                text: "Over the last 2 weeks, how often have you been bothered by moving or speaking so slowly that other people could have noticed? Or the opposite - being so fidgety or restless that you have been moving around a lot more than usual?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "thoughts_of_harm",
                text: "Over the last 2 weeks, how often have you been bothered by thoughts that you would be better off dead, or of hurting yourself?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            }
        ],
        scoring: {
            calculate: (responses) => {
                const total = Object.values(responses).reduce((sum, value) => sum + parseInt(value), 0);
                let category, description, recommendations;
                
                if (total <= 4) {
                    category = "Minimal depression";
                    description = "Your responses suggest minimal or no depression symptoms.";
                    recommendations = [
                        "Continue maintaining your mental wellness routine",
                        "Practice regular exercise and healthy sleep habits",
                        "Stay connected with friends and family",
                        "Consider mindfulness or meditation practices"
                    ];
                } else if (total <= 9) {
                    category = "Mild depression";
                    description = "Your responses suggest mild depression symptoms.";
                    recommendations = [
                        "Consider talking to a mental health professional",
                        "Increase physical activity and outdoor time",
                        "Practice stress management techniques",
                        "Maintain regular sleep schedule"
                    ];
                } else if (total <= 14) {
                    category = "Moderate depression";
                    description = "Your responses suggest moderate depression symptoms.";
                    recommendations = [
                        "Recommend consultation with a mental health professional",
                        "Consider therapy or counseling services",
                        "Develop a structured daily routine",
                        "Reach out to support networks"
                    ];
                } else if (total <= 19) {
                    category = "Moderately severe depression";
                    description = "Your responses suggest moderately severe depression symptoms.";
                    recommendations = [
                        "Strongly recommend professional mental health support",
                        "Consider medication evaluation with a psychiatrist",
                        "Engage in regular therapy sessions",
                        "Build a comprehensive support system"
                    ];
                } else {
                    category = "Severe depression";
                    description = "Your responses suggest severe depression symptoms.";
                    recommendations = [
                        "Immediate professional mental health support recommended",
                        "Consider crisis intervention if experiencing suicidal thoughts",
                        "Comprehensive treatment plan with mental health team",
                        "24/7 support resources may be beneficial"
                    ];
                }
                
                return { total, category, description, recommendations };
            }
        }
    },
    gad7: {
        name: "GAD-7 Anxiety Screening",
        description: "Generalized Anxiety Disorder-7 for anxiety screening",
        questions: [
            {
                id: "nervous_anxious",
                text: "Over the last 2 weeks, how often have you been bothered by feeling nervous, anxious, or on edge?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "not_able_control",
                text: "Over the last 2 weeks, how often have you been bothered by not being able to stop or control worrying?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "worrying_too_much",
                text: "Over the last 2 weeks, how often have you been bothered by worrying too much about different things?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "trouble_relaxing",
                text: "Over the last 2 weeks, how often have you been bothered by trouble relaxing?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "restless",
                text: "Over the last 2 weeks, how often have you been bothered by being so restless that it is hard to sit still?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "annoyed_irritable",
                text: "Over the last 2 weeks, how often have you been bothered by becoming easily annoyed or irritable?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            },
            {
                id: "afraid",
                text: "Over the last 2 weeks, how often have you been bothered by feeling afraid, as if something awful might happen?",
                options: [
                    { value: 0, text: "Not at all" },
                    { value: 1, text: "Several days" },
                    { value: 2, text: "More than half the days" },
                    { value: 3, text: "Nearly every day" }
                ]
            }
        ],
        scoring: {
            calculate: (responses) => {
                const total = Object.values(responses).reduce((sum, value) => sum + parseInt(value), 0);
                let category, description, recommendations;
                
                if (total <= 4) {
                    category = "Minimal anxiety";
                    description = "Your responses suggest minimal or no anxiety symptoms.";
                    recommendations = [
                        "Continue practicing stress management techniques",
                        "Maintain regular exercise and sleep routine",
                        "Practice mindfulness or relaxation exercises",
                        "Stay connected with your support network"
                    ];
                } else if (total <= 9) {
                    category = "Mild anxiety";
                    description = "Your responses suggest mild anxiety symptoms.";
                    recommendations = [
                        "Consider learning anxiety management techniques",
                        "Practice deep breathing and relaxation exercises",
                        "Limit caffeine and alcohol consumption",
                        "Consider talking to a counselor if symptoms persist"
                    ];
                } else if (total <= 14) {
                    category = "Moderate anxiety";
                    description = "Your responses suggest moderate anxiety symptoms.";
                    recommendations = [
                        "Recommend consultation with a mental health professional",
                        "Consider cognitive-behavioral therapy (CBT)",
                        "Practice regular relaxation and mindfulness techniques",
                        "Develop a structured anxiety management plan"
                    ];
                } else {
                    category = "Severe anxiety";
                    description = "Your responses suggest severe anxiety symptoms.";
                    recommendations = [
                        "Strongly recommend professional mental health support",
                        "Consider medication evaluation with a psychiatrist",
                        "Engage in regular therapy sessions",
                        "Comprehensive treatment plan may be beneficial"
                    ];
                }
                
                return { total, category, description, recommendations };
            }
        }
    },
    mood: {
        name: "Daily Mood Assessment",
        description: "Track your daily mood and emotional well-being",
        questions: [
            {
                id: "mood_rating",
                text: "How would you rate your overall mood today?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Poor", "Poor", "Fair", "Good", "Excellent"]
            },
            {
                id: "energy_level",
                text: "How would you rate your energy level today?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Low", "Low", "Moderate", "High", "Very High"]
            },
            {
                id: "sleep_quality",
                text: "How would you rate your sleep quality last night?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Poor", "Poor", "Fair", "Good", "Excellent"]
            },
            {
                id: "stress_level",
                text: "How would you rate your stress level today?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Low", "Low", "Moderate", "High", "Very High"]
            },
            {
                id: "social_connection",
                text: "How connected did you feel to others today?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Disconnected", "Disconnected", "Neutral", "Connected", "Very Connected"]
            },
            {
                id: "productivity",
                text: "How productive did you feel today?",
                type: "scale",
                min: 1,
                max: 10,
                labels: ["Very Low", "Low", "Moderate", "High", "Very High"]
            }
        ],
        scoring: {
            calculate: (responses) => {
                const mood = parseInt(responses.mood_rating);
                const energy = parseInt(responses.energy_level);
                const sleep = parseInt(responses.sleep_quality);
                const stress = parseInt(responses.stress_level);
                const social = parseInt(responses.social_connection);
                const productivity = parseInt(responses.productivity);
                
                const total = mood + energy + sleep + social + productivity - stress;
                const average = total / 5;
                
                let category, description, recommendations;
                
                if (average >= 7) {
                    category = "Excellent Well-being";
                    description = "Your responses indicate excellent overall well-being.";
                    recommendations = [
                        "Continue your current wellness routine",
                        "Share your positive strategies with others",
                        "Consider mentoring or supporting others",
                        "Maintain your healthy habits"
                    ];
                } else if (average >= 5) {
                    category = "Good Well-being";
                    description = "Your responses indicate good overall well-being with room for improvement.";
                    recommendations = [
                        "Focus on areas with lower scores",
                        "Consider small improvements in daily routine",
                        "Practice gratitude and positive thinking",
                        "Maintain social connections"
                    ];
                } else if (average >= 3) {
                    category = "Fair Well-being";
                    description = "Your responses indicate fair well-being that could benefit from attention.";
                    recommendations = [
                        "Identify specific areas needing improvement",
                        "Consider professional support or counseling",
                        "Develop a structured self-care routine",
                        "Reach out to your support network"
                    ];
                } else {
                    category = "Poor Well-being";
                    description = "Your responses indicate poor well-being that requires immediate attention.";
                    recommendations = [
                        "Seek professional mental health support",
                        "Consider crisis resources if needed",
                        "Develop a comprehensive support plan",
                        "Focus on basic self-care needs first"
                    ];
                }
                
                return { total, average, category, description, recommendations, details: { mood, energy, sleep, stress, social, productivity } };
            }
        }
    }
};

// Initialize assessment interface
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeAssessment();
    setupEventListeners();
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

// Initialize assessment interface
function initializeAssessment() {
    const assessmentType = getUrlParameter('type');
    if (assessmentType && assessments[assessmentType]) {
        startAssessment(assessmentType);
    } else {
        showAssessmentSelection();
    }
}

// Show assessment selection
function showAssessmentSelection() {
    const assessmentContainer = document.getElementById('assessmentContainer');
    assessmentContainer.innerHTML = `
        <div class="assessment-header">
            <h1>Mental Health Assessments</h1>
            <p>Choose an assessment to evaluate your mental health and well-being</p>
        </div>
        <div class="assessment-types">
            <div class="assessment-type-card" onclick="startAssessment('phq9')">
                <div class="assessment-icon">😔</div>
                <h4>PHQ-9 Depression Screening</h4>
                <p>Assess symptoms of depression over the past 2 weeks</p>
                <small>9 questions • 2-3 minutes</small>
            </div>
            <div class="assessment-type-card" onclick="startAssessment('gad7')">
                <div class="assessment-icon">😰</div>
                <h4>GAD-7 Anxiety Screening</h4>
                <p>Evaluate symptoms of generalized anxiety disorder</p>
                <small>7 questions • 2-3 minutes</small>
            </div>
            <div class="assessment-type-card" onclick="startAssessment('mood')">
                <div class="assessment-icon">😊</div>
                <h4>Daily Mood Assessment</h4>
                <p>Track your daily mood and emotional well-being</p>
                <small>6 questions • 1-2 minutes</small>
            </div>
        </div>
    `;
}

// Start assessment
function startAssessment(type) {
    currentAssessment = assessments[type];
    assessmentStep = 1;
    assessmentData = {};
    
    displayAssessment();
}

// Display assessment questions
function displayAssessment() {
    const assessmentContainer = document.getElementById('assessmentContainer');
    const progress = (assessmentStep / currentAssessment.questions.length) * 100;
    
    const currentQuestion = currentAssessment.questions[assessmentStep - 1];
    
    assessmentContainer.innerHTML = `
        <div class="assessment-card">
            <div class="assessment-card-header">
                <h3>${currentAssessment.name}</h3>
                <p>${currentAssessment.description}</p>
            </div>
            <div class="assessment-card-body">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${progress}%"></div>
                </div>
                <div class="question-group">
                    <div class="question-title">Question ${assessmentStep} of ${currentAssessment.questions.length}</div>
                    <h4>${currentQuestion.text}</h4>
                    <div class="question-options" id="questionOptions">
                        ${generateQuestionOptions(currentQuestion)}
                    </div>
                </div>
                <div class="assessment-actions">
                    <button class="btn btn-secondary" onclick="previousQuestion()" ${assessmentStep === 1 ? 'disabled' : ''}>
                        <i class="fas fa-arrow-left"></i> Previous
                    </button>
                    <span>Question ${assessmentStep} of ${currentAssessment.questions.length}</span>
                    <button class="btn btn-primary" onclick="nextQuestion()" id="nextButton" disabled>
                        ${assessmentStep === currentAssessment.questions.length ? 'Complete Assessment' : 'Next'}
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
    
    setupQuestionListeners();
}

// Generate question options
function generateQuestionOptions(question) {
    if (question.type === 'scale') {
        return `
            <div class="scale-options">
                ${Array.from({ length: question.max - question.min + 1 }, (_, i) => {
                    const value = question.min + i;
                    return `
                        <div class="scale-option" data-value="${value}" onclick="selectScaleOption('${question.id}', ${value})">
                            ${value}
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="scale-labels">
                <span>${question.labels[0]}</span>
                <span>${question.labels[question.labels.length - 1]}</span>
            </div>
        `;
    } else {
        return question.options.map(option => `
            <div class="question-option" onclick="selectOption('${question.id}', ${option.value})">
                <input type="radio" name="${question.id}" value="${option.value}" id="${question.id}_${option.value}">
                <label for="${question.id}_${option.value}">${option.text}</label>
            </div>
        `).join('');
    }
}

// Setup question listeners
function setupQuestionListeners() {
    const options = document.querySelectorAll('.question-option');
    options.forEach(option => {
        option.addEventListener('click', function() {
            const input = this.querySelector('input[type="radio"]');
            if (input) {
                input.checked = true;
                selectOption(input.name, input.value);
            }
        });
    });
}

// Select option
function selectOption(questionId, value) {
    assessmentData[questionId] = value;
    
    // Update visual feedback
    document.querySelectorAll('.question-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`input[value="${value}"]`).closest('.question-option');
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }
    
    // Enable next button
    document.getElementById('nextButton').disabled = false;
}

// Select scale option
function selectScaleOption(questionId, value) {
    assessmentData[questionId] = value;
    
    // Update visual feedback
    document.querySelectorAll('.scale-option').forEach(option => {
        option.classList.remove('selected');
    });
    
    const selectedOption = document.querySelector(`[data-value="${value}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }
    
    // Enable next button
    document.getElementById('nextButton').disabled = false;
}

// Next question
function nextQuestion() {
    if (assessmentStep < currentAssessment.questions.length) {
        assessmentStep++;
        displayAssessment();
    } else {
        completeAssessment();
    }
}

// Previous question
function previousQuestion() {
    if (assessmentStep > 1) {
        assessmentStep--;
        displayAssessment();
    }
}

// Complete assessment
function completeAssessment() {
    const results = currentAssessment.scoring.calculate(assessmentData);
    displayResults(results);
    saveAssessmentResults(results);
}

// Display results
function displayResults(results) {
    const assessmentContainer = document.getElementById('assessmentContainer');
    
    assessmentContainer.innerHTML = `
        <div class="assessment-card">
            <div class="assessment-card-header">
                <h3>${currentAssessment.name} - Results</h3>
                <p>Your assessment has been completed successfully</p>
            </div>
            <div class="assessment-card-body">
                <div class="assessment-results">
                    <div class="result-score">${results.total || results.average?.toFixed(1)}</div>
                    <div class="result-category">${results.category}</div>
                    <div class="result-description">${results.description}</div>
                </div>
                
                <div class="recommendations">
                    <h4>Recommendations</h4>
                    <ul>
                        ${results.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="assessment-actions">
                    <button class="btn btn-outline" onclick="showAssessmentSelection()">
                        <i class="fas fa-arrow-left"></i> Take Another Assessment
                    </button>
                    <button class="btn btn-primary" onclick="window.location.href='/dashboard'">
                        <i class="fas fa-chart-line"></i> View Dashboard
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Save assessment results
function saveAssessmentResults(results) {
    const token = localStorage.getItem('token');
    
    fetch('/api/assessments', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
            type: currentAssessment.name,
            score: results.total || results.average,
            category: results.category,
            responses: assessmentData,
            results: results
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Assessment results saved successfully');
        showToast('Assessment completed successfully!', 'success');
    })
    .catch(error => {
        console.error('Failed to save assessment results:', error);
        showToast('Failed to save assessment results', 'error');
    });
}

// Setup event listeners
function setupEventListeners() {
    const logoutBtn = document.getElementById('logoutBtn');
    const themeToggle = document.getElementById('themeToggle');
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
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

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : 'success'} border-0`;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

// Get URL parameter
function getUrlParameter(name) {
    name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
    const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
    const results = regex.exec(location.search);
    return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
}

// Load saved preferences
function loadPreferences() {
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
}

// Initialize preferences on page load
loadPreferences();