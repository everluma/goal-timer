const { useState, useEffect, useRef } = React;

// মূল অ্যাপ কম্পোনেন্ট
function GoalTimerApp() {
    const [goal, setGoal] = useState(null);
    const [goalName, setGoalName] = useState('');
    const [endDate, setEndDate] = useState('');
    const [dailyHours, setDailyHours] = useState(12);
    const [currentTime, setCurrentTime] = useState(new Date());
    
    // লোকাল স্টোরেজ থেকে লোড করা
    useEffect(() => {
        const savedGoal = localStorage.getItem('goal');
        if (savedGoal) {
            const parsed = JSON.parse(savedGoal);
            setGoal(parsed);
            setGoalName(parsed.name);
            setEndDate(parsed.endDate.split('T')[0]);
            setDailyHours(parsed.dailyHours);
        }
    }, []);
    
    // প্রতি সেকেন্ডে সময় আপডেট
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    
    // গোল সেট করা
    const setNewGoal = () => {
        if (!goalName || !endDate || !dailyHours) {
            alert('দয়া করে সব তথ্য পূরণ করুন!');
            return;
        }
        
        const newGoal = {
            name: goalName,
            endDate: new Date(endDate).toISOString(),
            dailyHours: parseFloat(dailyHours),
            startDate: new Date().toISOString()
        };
        
        setGoal(newGoal);
        localStorage.setItem('goal', JSON.stringify(newGoal));
    };
    
    // বাকি সময় ক্যালকুলেশন
    const calculateRemaining = () => {
        if (!goal) return null;
        
        const now = currentTime.getTime();
        const end = new Date(goal.endDate).getTime();
        const remaining = end - now;
        
        if (remaining <= 0) return { completed: true };
        
        const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((remaining % (86400000)) / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        
        // মোট সময় (দিন থেকে ঘণ্টায়)
        const start = new Date(goal.startDate).getTime();
        const totalDuration = end - start;
        const elapsed = now - start;
        const percentage = (elapsed / totalDuration) * 100;
        
        return {
            days, hours, minutes, seconds,
            percentage: Math.min(100, Math.max(0, percentage)),
            totalRemainingSeconds: remaining / 1000
        };
    };
    
    // আজকের অগ্রগতি
    const calculateDailyProgress = () => {
        if (!goal) return null;
        
        const now = currentTime;
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0);
        const workedHours = Math.max(0, Math.min(goal.dailyHours, 
            (now - startOfDay) / (1000 * 60 * 60)));
        
        const percentage = (workedHours / goal.dailyHours) * 100;
        const remaining = goal.dailyHours - workedHours;
        
        return {
            worked: workedHours.toFixed(1),
            remaining: remaining.toFixed(1),
            percentage: Math.min(100, percentage),
            isCompleted: workedHours >= goal.dailyHours
        };
    };
    
    const remaining = calculateRemaining();
    const dailyProgress = calculateDailyProgress();
    
    return (
        <div className="container">
            {/* গোল সেট করার ফর্ম */}
            <div className="goal-card">
                <h1>🎯 গোল টাইমার - ডিজিটাল বালিঘড়ি</h1>
                
                <div className="input-group">
                    <div className="input-field">
                        <label><i className="fas fa-bullseye"></i> গোলের নাম</label>
                        <input 
                            type="text" 
                            value={goalName}
                            onChange={(e) => setGoalName(e.target.value)}
                            placeholder="যেমন: ৬ মাসে ওয়েব ডেভেলপার হওয়া"
                        />
                    </div>
                    
                    <div className="input-field">
                        <label><i className="fas fa-calendar"></i> শেষ তারিখ</label>
                        <input 
                            type="date" 
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    
                    <div className="input-field">
                        <label><i className="fas fa-clock"></i> দৈনিক টার্গেট (ঘণ্টা)</label>
                        <input 
                            type="number" 
                            value={dailyHours}
                            onChange={(e) => setDailyHours(e.target.value)}
                            step="0.5"
                            placeholder="যেমন: 12"
                        />
                    </div>
                </div>
                
                <button onClick={setNewGoal}>
                    <i className="fas fa-play"></i> গোল সেট করুন ও শুরু করুন
                </button>
            </div>
            
            {/* টাইমার সেকশন */}
            {goal && remaining && !remaining.completed && (
                <div className="timer-section">
                    {/* বড় কাউন্টডাউন */}
                    <div className="timer-card">
                        <h2>📅 {goal.name}</h2>
                        <div className="big-number">
                            {remaining.days} দিন {remaining.hours} ঘণ্টা {remaining.minutes} মিনিট {remaining.seconds} সেকেন্ড
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{width: `${remaining.percentage}%`}}>
                                {remaining.percentage.toFixed(1)}%
                            </div>
                        </div>
                    </div>
                    
                    {/* বালিঘড়ি (প্রগ্রেস সার্কেল) */}
                    <div className="timer-card">
                        <h2>⏳ অগ্রগতি বালিঘড়ি</h2>
                        <div className="progress-circle">
                            <canvas id="progressCanvas" width="200" height="200"></canvas>
                            <div className="progress-text">{remaining.percentage.toFixed(0)}%</div>
                        </div>
                    </div>
                    
                    {/* দৈনিক ও পরিসংখ্যান */}
                    <div className="timer-card">
                        <h2>📊 আজকের অগ্রগতি</h2>
                        <div className="stats-grid">
                            <div className="stat-box">
                                <div className="stat-label">কাজ করেছেন</div>
                                <div className="stat-value">{dailyProgress?.worked} ঘণ্টা</div>
                            </div>
                            <div className="stat-box">
                                <div className="stat-label">বাকি আছে</div>
                                <div className="stat-value">{dailyProgress?.remaining} ঘণ্টা</div>
                            </div>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{width: `${dailyProgress?.percentage}%`}}>
                                {dailyProgress?.percentage.toFixed(0)}%
                            </div>
                        </div>
                        
                        <div className={`message ${dailyProgress?.isCompleted ? 'success' : 'warning'}`}>
                            {dailyProgress?.isCompleted ? 
                                '🎉 আজকের লক্ষ্য পূরণ হয়েছে! দারুন কাজ!' : 
                                `⚠️ আজ ${dailyProgress?.remaining} ঘণ্টা বাকি, লেগে থাকুন!`}
                        </div>
                        
                        <h3 style={{marginTop: '20px'}}>📈 মোট অগ্রগতি</h3>
                        <div className="stat-box">
                            <div className="stat-label">মোট সময় কেটেছে</div>
                            <div className="stat-value">{remaining.percentage.toFixed(1)}%</div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* গোল শেষ হলে মেসেজ */}
            {goal && remaining && remaining.completed && (
                <div className="timer-card">
                    <h2>🎉 অভিনন্দন! 🎉</h2>
                    <div className="big-number">আপনার গোল সম্পন্ন হয়েছে!</div>
                    <p style={{fontSize: '18px', marginTop: '20px'}}>
                        আপনি {goal.name} লক্ষ্য অর্জন করেছেন। অসাধারণ!
                    </p>
                </div>
            )}
        </div>
    );
}

// প্রগ্রেস সার্কেল আপডেট করার ফাংশন
function updateProgressCircle(percentage) {
    const canvas = document.getElementById('progressCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const centerX = 100;
    const centerY = 100;
    const radius = 90;
    const startAngle = -0.5 * Math.PI;
    const endAngle = startAngle + (2 * Math.PI * percentage / 100);
    
    ctx.clearRect(0, 0, 200, 200);
    
    // ব্যাকগ্রাউন্ড সার্কেল
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 15;
    ctx.stroke();
    
    // প্রগ্রেস সার্কেল
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, startAngle, endAngle);
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 15;
    ctx.stroke();
}

// প্রতি সেকেন্ডে সার্কেল আপডেট
setInterval(() => {
    const remaining = document.querySelector('.progress-fill');
    if (remaining) {
        const percentage = parseFloat(remaining.style.width);
        if (!isNaN(percentage)) {
            updateProgressCircle(percentage);
        }
    }
}, 100);

// রেন্ডার করা
ReactDOM.render(<GoalTimerApp />, document.getElementById('root'));