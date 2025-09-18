document.addEventListener('DOMContentLoaded', function() {

    feather.replace();

    

    // --- Navigation ---

    const navLinks = document.querySelectorAll('.nav-link');

    const pages = document.querySelectorAll('.page-section');

    const mobileMenu = document.getElementById('mobile-menu');

    function showPage(pageId) {

        pages.forEach(page => page.classList.toggle('active', page.id === pageId));

        navLinks.forEach(link => link.classList.toggle('active', link.dataset.target === pageId));

        window.scrollTo(0, 0);

        mobileMenu.classList.add('hidden');

        document.getElementById('wisdom-explanation-container').classList.add('hidden');

    }

    navLinks.forEach(link => { link.addEventListener('click', (e) => { e.preventDefault(); showPage(link.dataset.target); }); });

    document.getElementById('mobile-menu-button').addEventListener('click', () => mobileMenu.classList.toggle('hidden'));

    // --- Gregorian Date ---

    document.getElementById('gregorian-date').textContent = "الخميس، ١٨ سبتمبر ٢٠٢٥";

    

    // --- Gemini API Caller ---

    async function callGeminiAPI(prompt) {

        const apiKey = ""; // Left empty for Canvas environment

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        const payload = {

            contents: [{

                parts: [{ text: prompt }]

            }],

        };

        try {

            const response = await fetch(apiUrl, {

                method: 'POST',

                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify(payload)

            });

            if (!response.ok) {

                throw new Error(`API call failed with status: ${response.status}`);

            }

            const result = await response.json();

            const candidate = result.candidates?.[0];

            if (candidate && candidate.content?.parts?.[0]?.text) {

                return candidate.content.parts[0].text;

            } else {

                return "لم أتمكن من العثور على إجابة. يرجى المحاولة مرة أخرى.";

            }

        } catch (error) {

            console.error("Gemini API call error:", error);

            return "حدث خطأ أثناء الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.";

        }

    }

    // --- Daily Wisdom ---

    const wisdoms = [

        { text: "قُلْ هُوَ اللَّهُ أَحَدٌ", source: "سورة الإخلاص", type: 'verse' },

        { text: "إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى...", source: "صحيح البخاري", type: 'hadith' },

        { text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا", source: "سورة الشرح", type: 'verse' },

        { text: "لا يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ.", source: "متفق عليه", type: 'hadith' }

    ];

    const wisdomTextEl = document.getElementById('wisdom-text');

    const wisdomSourceEl = document.getElementById('wisdom-source');

    const explainBtn = document.getElementById('explain-wisdom-btn');

    const explanationContainer = document.getElementById('wisdom-explanation-container');

    const explanationContent = document.getElementById('explanation-content');

    const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);

    const currentWisdom = wisdoms[dayOfYear % wisdoms.length];

    wisdomTextEl.textContent = `"${currentWisdom.text}"`;

    wisdomSourceEl.textContent = `~ ${currentWisdom.source} ~`;

    explainBtn.addEventListener('click', async () => {

        explainBtn.disabled = true;

        explanationContent.innerHTML = '<div class="flex justify-center items-center h-24"><span class="spinner"></span></div>';

        explanationContainer.classList.remove('hidden');

        const typeText = currentWisdom.type === 'verse' ? 'الآية القرآنية' : 'الحديث النبوي';

        const prompt = `اشرح ${typeText} التالي: "${currentWisdom.text}". قدم شرحًا مبسطًا وواضحًا، ثم أضف فقرة عن كيفية تطبيق هذه الحكمة في حياتنا اليومية بأسلوب ملهم ومحفز. اجعل الرد باللغة العربية.`;

        const explanation = await callGeminiAPI(prompt);

        explanationContent.textContent = explanation;

        explainBtn.disabled = false;

    });

    // --- Dua Maker ---

    const duaMakerBtn = document.getElementById('dua-maker-btn');

    const duaInput = document.getElementById('dua-input');

    const duaResultContainer = document.getElementById('dua-result-container');

    const duaResultContent = document.getElementById('dua-result-content');

    duaMakerBtn.addEventListener('click', async () => {

        if (duaInput.value.trim() === '') {

            duaResultContent.textContent = "الرجاء كتابة شيء في المربع أعلاه.";

            duaResultContainer.classList.remove('hidden');

            return;

        }

        duaMakerBtn.disabled = true;

        duaResultContent.innerHTML = '<div class="flex justify-center items-center h-24"><span class="spinner"></span></div>';

        duaResultContainer.classList.remove('hidden');

        const userRequest = duaInput.value;

        const prompt = `أنت عالم دين مسلم واسع المعرفة وفصيح اللسان. بناءً على طلب المستخدم التالي، قم بصياغة دعاء بليغ ومؤثر باللغة العربية الفصحى. يجب أن يكون الدعاء مناسبًا لمشاعر المستخدم، ومبنيًا على روحانية إسلامية أصيلة. طلب المستخدم هو: "${userRequest}"`;

        

        const generatedDua = await callGeminiAPI(prompt);

        duaResultContent.textContent = generatedDua;

        duaMakerBtn.disabled = false;

    });

    

    // --- Prayer Times & Countdown ---

    const prayerTimesContainer = document.getElementById('prayer-times-container');

    const prayerNames = { Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };

    let countdownInterval;

    function startCountdown(nextPrayerTime, prayerName) {

        document.getElementById('next-prayer-name').textContent = prayerName;

        if (countdownInterval) clearInterval(countdownInterval);

        countdownInterval = setInterval(() => {

            const distance = nextPrayerTime - new Date().getTime();

            if (distance < 0) {

                clearInterval(countdownInterval);

                document.getElementById('countdown-container').innerHTML = `<div class="text-2xl font-bold">حان الآن وقت صلاة ${prayerName}</div>`;

                setTimeout(setupPrayerTimes, 60000); 

                return;

            }

            const h = Math.floor(distance / 3600000), m = Math.floor((distance % 3600000) / 60000), s = Math.floor((distance % 60000) / 1000);

            document.getElementById('countdown-hours').textContent = String(h).padStart(2, '0');

            document.getElementById('countdown-minutes').textContent = String(m).padStart(2, '0');

            document.getElementById('countdown-seconds').textContent = String(s).padStart(2, '0');

        }, 1000);

    }

    

    function setupPrayerTimes() {

        // FINAL RADICAL FIX: Using user-provided times and rewritten logic for absolute accuracy.

        const timings = {

            Fajr: "05:11",

            Sunrise: "06:40",

            Dhuhr: "12:49",

            Asr: "16:18",

            Maghrib: "18:58",

            Isha: "20:16"

        };

        prayerTimesContainer.innerHTML = '';

        

        const now = new Date();

        const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

        const prayers = prayerOrder.map(key => {

            const time24 = timings[key];

            const [h, m] = time24.split(':').map(Number);

            const prayerDate = new Date();

            prayerDate.setHours(h, m, 0, 0);

            return {

                key: key,

                name: prayerNames[key],

                time24: time24,

                date: prayerDate

            };

        });

        let nextPrayerInfo = prayers.find(p => p.date.getTime() > now.getTime());

        if (!nextPrayerInfo) {

            // All prayers for today have passed, next is Fajr tomorrow

            nextPrayerInfo = prayers[0]; // Fajr

            const tomorrow = new Date();

            tomorrow.setDate(tomorrow.getDate() + 1);

            const [h, m] = nextPrayerInfo.time24.split(':').map(Number);

            tomorrow.setHours(h, m, 0, 0);

            nextPrayerInfo.date = tomorrow;

        }

        

        startCountdown(nextPrayerInfo.date, nextPrayerInfo.name);

        let prayerHTML = '';

        for (const prayer of prayers) {

            const isNext = prayer.key === nextPrayerInfo.key;

            const time12 = new Date(`1970-01-01T${prayer.time24}Z`).toLocaleTimeString('ar-EG', { hour: 'numeric', minute: 'numeric', hour12: true });

            prayerHTML += `<div class="prayer-card relative overflow-hidden text-center p-6 bg-card-dark rounded-2xl shadow-lg border border-gray-700/50 transition-all duration-300 ${isNext ? 'next-prayer' : 'hover:-translate-y-1 hover:shadow-xl'}">

                ${isNext ? '<div class="absolute top-0 right-0 bg-accent-dark text-bg-dark text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-xl">التالية</div>' : ''}

                <h3 class="text-xl font-semibold text-accent-dark mb-2">${prayer.name}</h3>

                <p class="text-3xl font-bold">${time12}</p>

            </div>`;

        }

        prayerTimesContainer.innerHTML = prayerHTML;

        const prayerCards = document.querySelectorAll('.prayer-card');

        prayerCards.forEach((card, index) => {

            card.classList.add('prayer-card-animated');

            card.style.animationName = 'slideInUp';

            card.style.animationDuration = '0.7s';

            card.style.animationDelay = `${index * 0.1}s`;

            card.style.animationTimingFunction = 'ease-out';

        });

    }

    setupPrayerTimes();

    // --- Adhkar Section ---

    const adhkars = {

        morning: [{ text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ...', count: 1 }, { text: 'اللّهُـمَّ بِكَ أَصْبَحْنا وَبِكَ أَمْسَيْنَا...', count: 1 }, { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ...', count: 3 }],

        evening: [{ text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ...', count: 1 }, { text: 'اللّهُـمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا...', count: 1 }, { text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.', count: 3 }],

        after_prayer: [{ text: 'أَسْتَغْفِرُ اللَّهَ (ثَلاثاً)', count: 1 }, { text: 'اللّهُـمَّ أَنْتَ السَّلامُ وَمِنْكَ السَّلامُ...', count: 1 }, { text: 'سُبْحَانَ اللَّهِ (33)، الْحَمْدُ لِلَّهِ (33)، اللَّهُ أَكْبَرُ (33)', count: 1}]

    };

    const track = document.getElementById('adhkar-track'), nextBtn = document.getElementById('next-btn'), prevBtn = document.getElementById('prev-btn'), typeBtns = document.querySelectorAll('.adhkar-type-btn'), counterEl = document.getElementById('adhkar-counter');

    let currentSlide = 0, slides = [];

    function loadAdhkar(type) {

        slides = adhkars[type];

        track.innerHTML = slides.map(dhikr => `<div class="carousel-slide p-4 md:p-8"><div class="text-center"><p class="dhikr-text text-xl md:text-2xl leading-loose mb-4">${dhikr.text}</p><div class="flex justify-center items-center gap-4"><span class="text-lg font-bold text-accent-dark">عدد المرات: ${dhikr.count}</span><button class="audio-btn p-2 rounded-full hover:bg-gray-700 transition-colors"><i data-feather="volume-2"></i></button></div></div></div>`).join('');

        feather.replace(); currentSlide = 0; updateCarousel();

    }

    function updateCarousel() { track.style.transform = `translateX(${currentSlide * 100}%)`; counterEl.textContent = `الذكر ${currentSlide + 1} من ${slides.length}`; }

    

    nextBtn.addEventListener('click', () => { currentSlide = (currentSlide + 1) % slides.length; updateCarousel(); });

    prevBtn.addEventListener('click', () => { currentSlide = (currentSlide - 1 + slides.length) % slides.length; updateCarousel(); });

    typeBtns.forEach(btn => { btn.addEventListener('click', () => { typeBtns.forEach(b => b.classList.remove('active')); btn.classList.add('active'); loadAdhkar(btn.dataset.type); }); });

    

    loadAdhkar('morning');

    

    // --- Speech Synthesis for Adhkar ---

    const synth = window.speechSynthesis;

    track.addEventListener('click', (e) => { 

        const audioBtn = e.target.closest('.audio-btn');

        if(audioBtn) {

            const dhikrText = audioBtn.closest('.carousel-slide').querySelector('.dhikr-text').textContent;

            if (synth.speaking) {

                synth.cancel();

            }

            const utterance = new SpeechSynthesisUtterance(dhikrText);

            utterance.lang = 'ar-SA';

            utterance.rate = 0.8;

            synth.speak(utterance);

        }

    });

    document.getElementById('currentYear').textContent = new Date().getFullYear();

});