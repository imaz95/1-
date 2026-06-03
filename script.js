// --- 1. الإعدادات العامة والتوكن ---
const apiKey = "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"; // <--- ضع مفتاح Hugging Face هنا

let completedDays = parseInt(localStorage.getItem('savedDays')) || 0;

// --- 2. توليد المربعات عند تحميل الصفحة ---
const grid = document.getElementById('grid');

function createGrid() {
    grid.innerHTML = ""; // تنظيف الشبكة
    for (let i = 1; i <= 30; i++) {
        let div = document.createElement('div');
        div.className = 'day-box';
        div.id = 'day-' + i;
        div.innerText = i;
        // إذا كان اليوم مسجلاً سابقاً، نلونه بالأخضر
        if (i <= completedDays) {
            div.classList.add('completed');
        }
        grid.appendChild(div);
    }
    
    // إظهار زر الشهادة إذا كان مكتمل
    if (completedDays >= 30) {
        document.getElementById('cert-btn').style.display = 'block';
    }
}

// تشغيل توليد المربعات فوراً
createGrid();

// --- 3. دالة تسجيل العمل التطوعي ---
async function submitDay() {
    const textField = document.getElementById('volunteer-text');
    const responseField = document.getElementById('ai-response');
    const text = textField.value.trim();

    // أ- منع التكرار في نفس اليوم
    const today = new Date().toDateString(); // يحصل على تاريخ اليوم كـ نص (مثلاً: Tue Apr 21 2026)
    const lastDate = localStorage.getItem('lastRegistrationDate');

    if (lastDate === today) {
        alert("لقد سجلت إنجازك لهذا اليوم بالفعل! عد إلينا غداً لنكمل التحدي.");
        return;
    }

    // ب- التأكد من كتابة نص
    if (!text) {
        alert("من فضلك اكتب ماذا فعلت اليوم.");
        return;
    }

    if (completedDays >= 30) {
        alert("لقد أتممت التحدي بالفعل! يمكنك طباعة شهادتك.");
        return;
    }

    responseField.innerText = "جاري التحليل والتحفيز... ⏳";

    try {
        // ج- الاتصال بالذكاء الاصطناعي
        const response = await fetch("https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2", {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + apiKey,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                inputs: "<s>[INST] أنت مدرب تحفيزي عربي. المستخدم قام بعمل تطوعي: " + text + ". شجعه بحماس واقترح فكرة بسيطة لغد. [/INST]"
            })
        });

        const data = await response.json();
        let aiText = (data && data[0] && data[0].generated_text) ? 
                     data[0].generated_text.split("[/INST]")[1] : 
                     "عمل عظيم! استمر في العطاء.";

        responseField.innerText = aiText;

        // د- تحديث الحالة وحفظ البيانات
        completedDays++;
        localStorage.setItem('savedDays', completedDays);
        localStorage.setItem('lastRegistrationDate', today);

        // هـ- تحديث الواجهة
        document.getElementById('day-' + completedDays).classList.add('completed');
        textField.value = "";

        if (completedDays === 30) {
            document.getElementById('cert-btn').style.display = 'block';
        }

    } catch (error) {
        console.error("Error:", error);
        responseField.innerText = "أنت بطل! تم تسجيل يومك بنجاح.";
        
        // تسجيل اليوم حتى لو فشل الـ AI لضمان تجربة مستخدم جيدة
        completedDays++;
        localStorage.setItem('savedDays', completedDays);
        localStorage.setItem('lastRegistrationDate', today);
        document.getElementById('day-' + completedDays).classList.add('completed');
    }
}

// --- 4. دالة الشهادة ---
function generateCertificate() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "landscape" });
    
    doc.setFontSize(40);
    doc.text("Certificate of Volunteerism", 150, 60, { align: "center" });
    doc.setFontSize(20);
    doc.text("Congratulations! You completed 30 days of impact.", 150, 100, { align: "center" });
    
    doc.save("My_Impact_Certificate.pdf");
}