// O-NET Math P.6 Review App — Student Split Package (Protected)
const STUDENTS = window.STUDENTS || [];
const CHAPTER_DATA = window.CHAPTER_DATA || {};
const CHAPTER_NOS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

    // ====== PRIVACY & ANTI-INSPECT PROTECTION ======
    const ID_SALT = 'bkm-p6-onet-2569::';
    function sha256Pure(ascii) {
      function rightRotate(v, amt) { return (v >>> amt) | (v << (32 - amt)); }
      const mathPow = Math.pow, maxWord = mathPow(2, 32);
      let result = '', words = [], asciiBitLength = ascii.length * 8;
      const hash = [], k = [];
      let primeCounter = 0, isComposite = {};
      for (let cand = 2; primeCounter < 64; cand++) {
        if (!isComposite[cand]) {
          for (let i = 0; i < 313; i += cand) isComposite[i] = cand;
          hash[primeCounter] = (mathPow(cand, 0.5) * maxWord) | 0;
          k[primeCounter++] = (mathPow(cand, 1 / 3) * maxWord) | 0;
        }
      }
      ascii += '\x80';
      while ((ascii.length % 64) - 56) ascii += '\x00';
      for (let i = 0; i < ascii.length; i++) {
        const j = ascii.charCodeAt(i);
        words[i >> 2] |= j << (((3 - i) % 4) * 8);
      }
      words[words.length] = ((asciiBitLength / maxWord) | 0);
      words[words.length] = (asciiBitLength | 0);
      for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash.slice(0);
        for (let i = 0; i < 64; i++) {
          const w15 = w[i - 15], w2 = w[i - 2];
          const a = hash[0], e = hash[4];
          const t1 = hash[7]
            + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
            + ((e & hash[5]) ^ ((~e) & hash[6]))
            + k[i]
            + (w[i] = (i < 16) ? w[i] : (
                w[i - 16]
                + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                + w[i - 7]
                + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
              ) | 0);
          const t2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
            + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
          hash.unshift((t1 + t2) | 0);
          hash[4] = (hash[4] + t1) | 0;
          hash.pop();
        }
        for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
      }
      for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
          const b = (hash[i] >> (j * 8)) & 255;
          result += (b < 16 ? '0' : '') + b.toString(16);
        }
      }
      return result;
    }

    (function enableUiProtection() {
      document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        showToast('ไม่อนุญาตให้คลิกขวาในหน้านี้ครับ', 'fa-shield-halved');
      });
      document.addEventListener('keydown', (e) => {
        const key = (e.key || '').toLowerCase();
        const ctrl = e.ctrlKey || e.metaKey;
        const blocked =
          e.key === 'F12' ||
          e.keyCode === 123 ||
          (ctrl && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) ||
          (ctrl && (key === 'u' || key === 's'));
        if (blocked) {
          e.preventDefault();
          e.stopPropagation();
          showToast('ไม่อนุญาตให้ใช้ปุ่มลัดดูโค้ดหรือบันทึกหน้าเว็บครับ', 'fa-shield-halved');
        }
      }, true);
    })();

    const LETTERS = ['A', 'B', 'C', 'D'];
    const IS_ADMIN = false;
    const STORAGE_KEY = 'p6_math_review_v2_all11';
    const SESSION_KEY = STORAGE_KEY + '_session_v1';
    const ADMIN_UNLOCKS_CACHE_KEY = 'p6_math_review_global_unlocks_v1';

    // ====== PUBLIC FIREBASE (Exact same project as 15. พิเศษ.html) ======
    const firebaseConfig = {
      apiKey: "AIza" + "SyCQlVzy_LBImNp5TJNwRuepFzvxWm8AyZk",
      authDomain: "ai-quiz-app-aefee.firebaseapp.com",
      projectId: "ai-quiz-app-aefee",
      storageBucket: "ai-quiz-app-aefee.firebasestorage.app",
      messagingSenderId: "274192258111",
      appId: "1:274192258111:web:4120c9118229b5644dd48a",
      measurementId: "G-V90KRM0L63"
    };
    const FIREBASE_APP_ID = 'ai-quiz-generator-v3';
    const FB_COLLECTION = 'p6_math_review_progress';
    const FB_CONFIG_COLLECTION = 'p6_math_review_config';
    const FB_UNLOCKS_DOC = 'global_unlocks';

    const fb = {
      ready: false,
      status: 'กำลังเชื่อมต่อ Firebase...',
      db: null,
      auth: null,
      fs: null,
      unsub: null,
      unsubUnlocks: null
    };

    function loadAdminUnlocksCache() {
      try {
        const raw = localStorage.getItem(ADMIN_UNLOCKS_CACHE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return (parsed && typeof parsed === 'object') ? parsed : {};
      } catch (e) { return {}; }
    }
    function saveAdminUnlocksCache(obj) {
      try { localStorage.setItem(ADMIN_UNLOCKS_CACHE_KEY, JSON.stringify(obj || {})); } catch (e) {}
    }
    let adminUnlocks = loadAdminUnlocksCache();

    async function initFirebase() {
      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
          import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
        ]);
        const fbApp = appMod.initializeApp(firebaseConfig);
        fb.auth = authMod.getAuth(fbApp);
        fb.db = fsMod.getFirestore(fbApp);
        fb.fs = fsMod;
        await authMod.signInAnonymously(fb.auth);
        fb.ready = true;
        fb.status = 'ซิงค์ Firebase แล้ว';
        subscribeAdminUnlocks();
        if (state.student) {
          subscribeStudentFirebase(state.student.id);
        }
        render();
      } catch (err) {
        fb.ready = false;
        fb.status = 'บันทึกในเครื่อง (ออฟไลน์)';
        render();
      }
    }

    function getFbDocRef(studentId) {
      return fb.fs.doc(fb.db, 'artifacts', FIREBASE_APP_ID, 'public', 'data', FB_COLLECTION, studentId);
    }

    function getAdminUnlocksDocRef() {
      return fb.fs.doc(fb.db, 'artifacts', FIREBASE_APP_ID, 'public', 'data', FB_CONFIG_COLLECTION, FB_UNLOCKS_DOC);
    }

    function subscribeAdminUnlocks() {
      if (typeof fb.unsubUnlocks === 'function') {
        try { fb.unsubUnlocks(); } catch (e) {}
        fb.unsubUnlocks = null;
      }
      if (!fb.ready || !fb.db || !fb.fs) return;
      try {
        const ref = getAdminUnlocksDocRef();
        fb.unsubUnlocks = fb.fs.onSnapshot(ref, (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            const map = (data && data.unlockedChapters && typeof data.unlockedChapters === 'object')
              ? data.unlockedChapters
              : {};
            adminUnlocks = { ...map };
            saveAdminUnlocksCache(adminUnlocks);
            render();
          }
        }, () => {});
      } catch (e) {}
    }

    async function saveAdminUnlocksToFirebase(newMap) {
      adminUnlocks = { ...newMap };
      saveAdminUnlocksCache(adminUnlocks);
      render();
      if (!fb.ready || !fb.db || !fb.fs) {
        showToast('บันทึกในเครื่องแล้ว (รอเชื่อมต่อ Firebase เพื่อซิงค์ให้นักเรียน)', 'fa-cloud');
        return;
      }
      try {
        const ref = getAdminUnlocksDocRef();
        await fb.fs.setDoc(ref, {
          unlockedChapters: adminUnlocks,
          updatedBy: 'admin_kru_amorn',
          updatedAt: new Date().toISOString()
        });
      } catch (e) {
        showToast('ไม่สามารถซิงค์การปลดล็อคไปยัง Firebase ได้ในขณะนี้', 'fa-triangle-exclamation');
      }
    }

    function stopFirebaseListener() {
      if (typeof fb.unsub === 'function') {
        try { fb.unsub(); } catch (e) {}
        fb.unsub = null;
      }
    }

    function subscribeStudentFirebase(studentId) {
      stopFirebaseListener();
      if (!fb.ready || !fb.db || !fb.fs) return;
      try {
        const ref = getFbDocRef(studentId);
        fb.unsub = fb.fs.onSnapshot(ref, (snap) => {
          if (snap.exists()) {
            const remote = snap.data();
            if (remote && remote.chapters) {
              const all = loadAllLocal();
              all[studentId] = remote;
              saveAllLocal(all);
              render();
            }
          }
        }, () => {});
      } catch (e) {}
    }

    async function syncProgressToFirebase(studentId, progressObj) {
      if (!fb.ready || !fb.db || !fb.fs) return;
      try {
        const ref = getFbDocRef(studentId);
        await fb.fs.setDoc(ref, {
          ...progressObj,
          studentId,
          studentName: state.student ? state.student.name : '',
          updatedAt: new Date().toISOString()
        });
      } catch (e) {}
    }

    async function clearProgressInFirebase(studentId) {
      if (!fb.ready || !fb.db || !fb.fs) return;
      try {
        const ref = getFbDocRef(studentId);
        await fb.fs.setDoc(ref, {
          chapters: {},
          studentId,
          studentName: state.student ? state.student.name : '',
          updatedAt: new Date().toISOString()
        });
      } catch (e) {}
    }

    // ====== AUDIO ENGINE ======
    let audioCtx = null;
    function getAudioCtx() {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(type) {
      if (!state.soundOn) return;
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === 'click') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
          gain.gain.setValueAtTime(0.11, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now); osc.stop(now + 0.09);
        } else if (type === 'correct') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.09);
          osc.frequency.setValueAtTime(783.99, now + 0.18);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          osc.start(now); osc.stop(now + 0.4);
        } else if (type === 'wrong') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(260, now);
          osc.frequency.linearRampToValueAtTime(195, now + 0.22);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now); osc.stop(now + 0.3);
        } else if (type === 'finish') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.1);
          osc.frequency.setValueAtTime(783.99, now + 0.2);
          osc.frequency.setValueAtTime(1046.5, now + 0.32);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.start(now); osc.stop(now + 0.58);
        }
      } catch (e) {}
    }

    // ====== STORAGE & PROGRESS HELPERS ======
    function loadAllLocal() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }
    function saveAllLocal(obj) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch (e) {}
    }

    function getStudentProgress(studentId) {
      const all = loadAllLocal();
      const rec = all[studentId];
      if (!rec || typeof rec !== 'object') return { chapters: {} };
      return { chapters: rec.chapters || {} };
    }

    function getChapterProg(studentId, chNo) {
      const prog = getStudentProgress(studentId);
      return prog.chapters[String(chNo)] || {
        readLessons: [],
        masteredNums: [],
        practiceLast: null,
        practiceBest: null,
        examLast: null,
        examBest: null
      };
    }

    function updateChapterProg(studentId, chNo, updater) {
      const all = loadAllLocal();
      const rec = (all[studentId] && typeof all[studentId] === 'object') ? all[studentId] : { chapters: {} };
      if (!rec.chapters) rec.chapters = {};
      const key = String(chNo);
      const cur = rec.chapters[key] || {
        readLessons: [],
        masteredNums: [],
        practiceLast: null,
        practiceBest: null,
        examLast: null,
        examBest: null
      };
      rec.chapters[key] = updater(cur);
      all[studentId] = rec;
      saveAllLocal(all);
      syncProgressToFirebase(studentId, rec);
    }

    function resetAllStudentProgress(studentId) {
      const all = loadAllLocal();
      all[studentId] = { chapters: {} };
      saveAllLocal(all);
      clearProgressInFirebase(studentId);
    }

    // ====== PRACTICE MASTERY (100% REQUIRED TO UNLOCK REAL EXAM) ======
    function getMasteredNums(chNo, chProg) {
      const ch = CHAPTER_DATA[String(chNo)];
      const allNums = ch ? ch.practice.map(q => q.n) : [];
      const validSet = new Set(allNums);
      if (chProg && Array.isArray(chProg.masteredNums) && chProg.masteredNums.length > 0) {
        return Array.from(new Set(chProg.masteredNums.filter(n => validSet.has(n)))).sort((a, b) => a - b);
      }
      // Backward compatibility: students who already scored 100% before v1.2 keep mastery
      if (chProg && chProg.practiceBest && (chProg.practiceBest.correct >= allNums.length || Number(chProg.practiceBest.score) >= 99.99)) {
        return allNums.slice();
      }
      return [];
    }

    function isPracticeMastered(studentId, chNo) {
      const ch = CHAPTER_DATA[String(chNo)];
      if (!ch) return false;
      const cp = getChapterProg(studentId, chNo);
      return getMasteredNums(chNo, cp).length >= ch.practice.length;
    }

    function getMissedPracticeQuestions(studentId, chNo) {
      const ch = CHAPTER_DATA[String(chNo)];
      if (!ch) return [];
      const cp = getChapterProg(studentId, chNo);
      const mastered = new Set(getMasteredNums(chNo, cp));
      return ch.practice.filter(q => !mastered.has(q.n));
    }

    // ====== UNLOCK RULE (Ch 1-7 Unlocked; Admin Override via Firebase; Ch 8-11 Require Full Score 100/100) ======
    function isPerfectExam(chProg) {
      if (!chProg) return false;
      const best = chProg.examBest || chProg.examLast;
      if (!best) return false;
      return best.correctCount >= 15 || Number(best.score) >= 99.99;
    }

    function isAdminUnlocked(chNo) {
      return !!(adminUnlocks && adminUnlocks[String(chNo)] === true);
    }

    function getMissingBefore8(studentId) {
      const missing = [];
      for (let i = 1; i <= 7; i++) {
        if (!isPerfectExam(getChapterProg(studentId, i))) missing.push(i);
      }
      return missing;
    }

    function isChapterUnlocked(studentId, chNo) {
      if (IS_ADMIN) return true;
      if (chNo <= 7) return true;
      if (isAdminUnlocked(chNo)) return true;
      if (chNo === 8) return getMissingBefore8(studentId).length === 0;
      if (!isChapterUnlocked(studentId, chNo - 1)) return false;
      const prevProg = getChapterProg(studentId, chNo - 1);
      return isPerfectExam(prevProg);
    }

    // ====== ABILITY LEVEL & SCORE ANALYTICS ======
    function getAbilityLevel(score) {
      if (score === null || score === undefined || Number.isNaN(score)) {
        return {
          label: 'รอประเมิน',
          sub: 'เริ่มทำสอบจริงเพื่อวัดระดับ',
          badgeCls: 'bg-slate-100 text-slate-600 border-slate-200',
          barColor: '#94a3b8',
          icon: 'fa-hourglass-half'
        };
      }
      const s = Number(score);
      if (s >= 90) {
        return {
          label: 'ดีเยี่ยม',
          sub: 'ระดับยอดเยี่ยม',
          badgeCls: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          barColor: '#10b981',
          icon: 'fa-crown'
        };
      }
      if (s >= 80) {
        return {
          label: 'ดีมาก',
          sub: 'ระดับชำนาญ',
          badgeCls: 'bg-sky-100 text-sky-800 border-sky-300',
          barColor: '#0ea5e9',
          icon: 'fa-star'
        };
      }
      if (s >= 70) {
        return {
          label: 'ดี',
          sub: 'ระดับก้าวหน้า',
          badgeCls: 'bg-indigo-100 text-indigo-800 border-indigo-300',
          barColor: '#6366f1',
          icon: 'fa-thumbs-up'
        };
      }
      if (s >= 50) {
        return {
          label: 'พอใช้',
          sub: 'ระดับพื้นฐาน',
          badgeCls: 'bg-amber-100 text-amber-800 border-amber-300',
          barColor: '#f59e0b',
          icon: 'fa-book-open'
        };
      }
      return {
        label: 'ควรปรับปรุง',
        sub: 'ควรทบทวนเนื้อหาเพิ่ม',
        badgeCls: 'bg-rose-100 text-rose-800 border-rose-300',
        barColor: '#e11d48',
        icon: 'fa-lightbulb'
      };
    }

    function computeOverallStats(studentId) {
      const prog = getStudentProgress(studentId);
      let examTested = 0;
      let examTotalScore = 0;
      let examPerfectCount = 0;
      let practiceTested = 0;
      let practiceTotalScore = 0;
      let unlockedCount = 0;

      CHAPTER_NOS.forEach(no => {
        if (isChapterUnlocked(studentId, no)) unlockedCount++;
        const cp = prog.chapters[String(no)];
        if (cp) {
          const eb = cp.examBest || cp.examLast;
          if (eb) {
            examTested++;
            examTotalScore += Number(eb.score) || 0;
            if (isPerfectExam(cp)) examPerfectCount++;
          }
          const pb = cp.practiceBest || cp.practiceLast;
          if (pb) {
            practiceTested++;
            practiceTotalScore += Number(pb.score) || 0;
          }
        }
      });

      const avgExam = examTested > 0 ? (examTotalScore / examTested) : null;
      const avgPractice = practiceTested > 0 ? (practiceTotalScore / practiceTested) : null;
      const ability = getAbilityLevel(avgExam !== null ? avgExam : avgPractice);

      return {
        examTested,
        examTotalScore,
        avgExam,
        examPerfectCount,
        practiceTested,
        avgPractice,
        unlockedCount,
        ability
      };
    }

    // ====== APP STATE ======
    const state = {
      view: 'login', // login | chapters | hub | learn | practice | practice_summary | exam | exam_result
      student: null,
      activeCh: 1,
      loginSelectedId: '',
      loginTypedId: '',
      loginError: '',
      showIdText: false,
      soundOn: true,

      lessonIdx: 0,

      practiceMode: 'all', // 'all' | 'missed'
      practiceQueue: [],
      practiceIdx: 0,
      practiceAnswers: [],
      practiceRevealed: false,
      practiceNumInput: '',

      examAnswers: {},
      examResult: null,

      modal: null
    };

    function shuffleArray(arr) {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }

    function preparePracticeQuestion(q, optOrder) {
      if (q.type !== 'mcq' || !Array.isArray(q.opts)) {
        return { ...q };
      }
      const perm = (Array.isArray(optOrder) && optOrder.length === q.opts.length)
        ? optOrder.slice()
        : shuffleArray(q.opts.map((_, idx) => idx));
      const shuffledOpts = perm.map(oldIdx => q.opts[oldIdx]);
      const newAnswerIndex = perm.indexOf(q.answerIndex);
      return {
        ...q,
        opts: shuffledOpts,
        answerIndex: newAnswerIndex,
        _optOrder: perm
      };
    }

    function saveSession() {
      try {
        if (!state.student) {
          localStorage.removeItem(SESSION_KEY);
          return;
        }
        const payload = {
          student: state.student,
          view: state.view,
          activeCh: state.activeCh,
          lessonIdx: state.lessonIdx,
          soundOn: state.soundOn
        };
        if (state.view === 'practice' && state.practiceQueue.length > 0) {
          payload.practiceMode = state.practiceMode;
          payload.practiceOrder = state.practiceQueue.map(q => ({ n: q.n, optOrder: q._optOrder || null }));
          payload.practiceIdx = state.practiceIdx;
          payload.practiceAnswers = state.practiceAnswers;
          payload.practiceRevealed = state.practiceRevealed;
        } else if (state.view === 'practice_summary') {
          payload.practiceMode = state.practiceMode;
          payload.practiceOrder = state.practiceQueue.map(q => ({ n: q.n, optOrder: q._optOrder || null }));
          payload.practiceAnswers = state.practiceAnswers;
        } else if (state.view === 'exam') {
          payload.examAnswers = state.examAnswers;
        } else if (state.view === 'exam_result' && state.examResult) {
          payload.examResult = state.examResult;
        }
        localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
      } catch (e) {}
    }

    function clearSession() {
      try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    }

    function restoreSession() {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== 'object') return;

        if (IS_ADMIN) {
          state.student = { id: 'admin_kru_amorn', name: 'ผู้ดูแลระบบ (Admin • ครูอมร)' };
        } else {
          if (!saved.student || !saved.student.id) return;
          const matched = STUDENTS.find(s => s.code === saved.student.id);
          if (!matched) return;
          state.student = { id: matched.code, name: matched.name };
        }

        if (typeof saved.soundOn === 'boolean') state.soundOn = saved.soundOn;
        const chNo = Number(saved.activeCh);
        state.activeCh = CHAPTER_DATA[String(chNo)] ? chNo : 1;
        const chObj = CHAPTER_DATA[String(state.activeCh)];
        const lIdx = Number(saved.lessonIdx) || 0;
        state.lessonIdx = (lIdx >= 0 && lIdx < chObj.lessons.length) ? lIdx : 0;

        const allowedViews = ['chapters', 'hub', 'learn', 'practice', 'practice_summary', 'exam', 'exam_result'];
        let targetView = allowedViews.includes(saved.view) ? saved.view : 'chapters';

        if (!IS_ADMIN && targetView !== 'chapters' && !isChapterUnlocked(state.student.id, state.activeCh)) {
          targetView = 'chapters';
        }

        if (targetView === 'practice' || targetView === 'practice_summary') {
          const order = Array.isArray(saved.practiceOrder) ? saved.practiceOrder : [];
          const qMap = new Map(chObj.practice.map(q => [q.n, q]));
          const rebuilt = order.map(o => {
            const baseQ = qMap.get(o.n);
            return baseQ ? preparePracticeQuestion(baseQ, o.optOrder) : null;
          }).filter(Boolean);
          if (rebuilt.length > 0) {
            state.practiceMode = saved.practiceMode === 'missed' ? 'missed' : 'all';
            state.practiceQueue = rebuilt;
            state.practiceAnswers = Array.isArray(saved.practiceAnswers) ? saved.practiceAnswers : [];
            state.practiceIdx = Math.min(Math.max(Number(saved.practiceIdx) || 0, 0), rebuilt.length - 1);
            state.practiceRevealed = !!saved.practiceRevealed && !!state.practiceAnswers[state.practiceIdx];
          } else {
            targetView = 'hub';
          }
        } else if (targetView === 'exam') {
          if (!IS_ADMIN && !isPracticeMastered(state.student.id, state.activeCh)) {
            targetView = 'hub';
          } else {
            state.examAnswers = (saved.examAnswers && typeof saved.examAnswers === 'object') ? saved.examAnswers : {};
          }
        } else if (targetView === 'exam_result') {
          if (saved.examResult && typeof saved.examResult === 'object') {
            state.examResult = saved.examResult;
          } else {
            targetView = 'hub';
          }
        }

        state.view = targetView;
      } catch (e) {}
    }

    let toastTimer = null;
    function showToast(msg, icon = 'fa-circle-info') {
      const root = document.getElementById('toast-root');
      root.innerHTML = `<div class="toast-box"><i class="fa-solid ${icon} text-[#63e3c8]"></i><span>${escapeHtml(msg)}</span></div>`;
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { root.innerHTML = ''; }, 3000);
    }

    function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function formatScore(num) {
      const n = Number(num) || 0;
      return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '');
    }

    function parseNumAnswer(val) {
      const cleaned = String(val ?? '').replace(/,/g, '').trim();
      if (!cleaned) return null;
      const n = Number(cleaned);
      return Number.isFinite(n) ? n : null;
    }

    function getActiveChapterObj() {
      return CHAPTER_DATA[String(state.activeCh)];
    }

    // ====== MODAL SYSTEM ======
    function openModal(config) { state.modal = config; renderModal(); }
    function closeModal() { state.modal = null; renderModal(); }

    function renderModal() {
      const root = document.getElementById('modal-root');
      if (!state.modal) { root.innerHTML = ''; return; }
      const m = state.modal;
      root.innerHTML = `
        <div class="modal-backdrop" id="modal-overlay">
          <div class="sync19-game w-full max-w-md shadow-2xl" role="dialog" aria-modal="true">
            <div class="flex items-center justify-between mb-3">
              <div class="sync19-brand">
                <span class="dot"></span>
                <span>${escapeHtml(m.badge || 'MKM QUIZ • ยืนยันการทำรายการ')}</span>
              </div>
              <button type="button" id="modal-close-x" class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition" aria-label="ปิด">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div class="bg-white text-[#1c2c4c] rounded-2xl p-5 shadow-lg">
              <h3 class="text-xl font-extrabold mb-2 text-center">${escapeHtml(m.title)}</h3>
              ${m.highlightHtml ? `<div class="my-3">${m.highlightHtml}</div>` : ''}
              <p class="text-center text-slate-600 font-medium leading-relaxed">${m.messageHtml || escapeHtml(m.message || '')}</p>
            </div>
            <div class="grid grid-cols-2 gap-3 mt-4">
              <button type="button" id="modal-cancel-btn" class="btn-3d btn-white text-base py-3">
                <i class="fa-solid fa-rotate-left"></i> ${escapeHtml(m.cancelText || 'ยกเลิก')}
              </button>
              <button type="button" id="modal-confirm-btn" class="btn-3d ${m.confirmClass || 'btn-mint'} text-base py-3">
                <i class="fa-solid fa-circle-check"></i> ${escapeHtml(m.confirmText || 'ยืนยัน')}
              </button>
            </div>
          </div>
        </div>
      `;

      document.getElementById('modal-close-x').addEventListener('click', () => { playTone('click'); closeModal(); });
      document.getElementById('modal-cancel-btn').addEventListener('click', () => { playTone('click'); closeModal(); });
      document.getElementById('modal-confirm-btn').addEventListener('click', () => {
        const fn = m.onConfirm;
        closeModal();
        if (typeof fn === 'function') fn();
      });
      document.getElementById('modal-overlay').addEventListener('click', (e) => {
        if (e.target.id === 'modal-overlay') closeModal();
      });
    }

    // ====== TOP NAV BAR ======
    function renderTopNav(backConfig) {
      const soundIcon = state.soundOn ? 'fa-volume-high' : 'fa-volume-xmark';
      const soundLabel = state.soundOn ? 'เสียง เปิด' : 'เสียง ปิด';
      const fbBadgeCls = fb.ready
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : 'bg-slate-100 text-slate-600 border-slate-200';
      const fbIcon = fb.ready ? 'fa-cloud-check' : 'fa-cloud';

      return `
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4 bg-white/95 backdrop-blur border border-slate-200/90 rounded-2xl px-4 py-3 shadow-sm">
          <div class="flex items-center gap-3 min-w-0">
            ${backConfig ? `
              <button type="button" id="nav-back-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition">
                <i class="fa-solid fa-arrow-left"></i> ${escapeHtml(backConfig.label)}
              </button>
            ` : `
              <div class="w-9 h-9 rounded-xl bg-[#273c68] text-[#63e3c8] flex items-center justify-center flex-none">
                <i class="fa-solid fa-graduation-cap"></i>
              </div>
            `}
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs font-bold text-slate-500">นักเรียนชั้น ป.6 • โรงเรียนบ้านโคกเมือง</span>
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${fbBadgeCls}">
                  <i class="fa-solid ${fbIcon} mr-1"></i>${escapeHtml(fb.status)}
                </span>
              </div>
              <div class="font-extrabold text-slate-800 truncate">${escapeHtml(state.student.name)}</div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" id="reset-all-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs sm:text-sm font-bold border border-amber-200 transition">
              <i class="fa-solid fa-trash-can"></i> ล้างคะแนนทั้งหมด
            </button>
            <button type="button" id="toggle-sound-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#293d68] text-white text-xs sm:text-sm font-bold hover:opacity-90 transition">
              <i class="fa-solid ${soundIcon} text-[#63e3c8]"></i> ${soundLabel}
            </button>
            <button type="button" id="logout-btn" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs sm:text-sm font-bold border border-rose-200 transition">
              <i class="fa-solid fa-right-from-bracket"></i> ออกจากระบบ
            </button>
          </div>
        </div>
      `;
    }

    function bindTopNav(backHandler) {
      const backBtn = document.getElementById('nav-back-btn');
      if (backBtn && backHandler) {
        backBtn.addEventListener('click', () => { playTone('click'); backHandler(); });
      }
      const resetBtn = document.getElementById('reset-all-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          playTone('click');
          openModal({
            badge: 'ล้างคะแนนทั้งหมด',
            title: 'ยืนยันการล้างคะแนนทั้งหมด?',
            messageHtml: `คะแนนฝึกฝน คะแนนสอบจริง และประวัติการอ่านของ <b>${escapeHtml(state.student.name)}</b> ทุกบทเรียนจะถูกล้างเป็น 0 (และบทที่ 8–11 จะถูกล็อคกลับไปเริ่มต้นใหม่) ทั้งในเครื่องและใน Firebase`,
            cancelText: 'ยกเลิก',
            confirmText: 'ล้างคะแนนทั้งหมด',
            confirmClass: 'btn-rose',
            onConfirm: () => {
              resetAllStudentProgress(state.student.id);
              state.view = 'chapters';
              showToast('ล้างคะแนนทั้งหมดเรียบร้อยแล้ว', 'fa-check');
              render();
            }
          });
        });
      }
      const soundBtn = document.getElementById('toggle-sound-btn');
      if (soundBtn) {
        soundBtn.addEventListener('click', () => {
          state.soundOn = !state.soundOn;
          if (state.soundOn) playTone('click');
          render();
        });
      }
      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          playTone('click');
          openModal({
            badge: 'ออกจากระบบ',
            title: 'ยืนยันการออกจากระบบ',
            message: 'คุณต้องการออกจากระบบเพื่อเปลี่ยนชื่อนักเรียนใช่หรือไม่?',
            cancelText: 'อยู่ต่อ',
            confirmText: 'ออกจากระบบ',
            confirmClass: 'btn-rose',
            onConfirm: () => {
              stopFirebaseListener();
              clearSession();
              state.student = null;
              state.loginTypedId = '';
              state.loginError = '';
              state.view = 'login';
              render();
            }
          });
        });
      }
    }

    // ====== SCREEN 1: LOGIN ======
    function renderLogin() {
      const app = document.getElementById('app');
      const optionsHtml = STUDENTS.map((s, idx) =>
        `<option value="${s.code}" ${state.loginSelectedId === s.code ? 'selected' : ''}>${idx + 1}. ${escapeHtml(s.name)}</option>`
      ).join('');

      app.innerHTML = `
        <div class="max-w-lg mx-auto mt-3 sm:mt-8">
          <div class="sync19-game">
            <div class="text-center mb-5">
              <div class="sync19-brand justify-center mb-2">
                <span class="dot"></span>
                <span>O-NET คณิตศาสตร์ ป.6 • By Kru Amorn</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">ระบบทบทวนและฝึกทำข้อสอบ</h1>
              <p class="text-blue-100/90 text-sm sm:text-base mt-1">โรงเรียนบ้านโคกเมือง • ครบทั้ง 11 บทเรียน พร้อมซิงค์คะแนน Firebase</p>
            </div>

            <form id="login-form" class="bg-white text-[#1f2847] rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
              <div>
                <label for="student-select" class="block text-sm font-extrabold text-slate-700 mb-1.5">
                  <i class="fa-solid fa-user-graduate text-indigo-600 mr-1"></i> เลือกชื่อนักเรียน (ป.6)
                </label>
                <select id="student-select" class="w-full rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none px-3.5 py-3 text-base font-semibold bg-slate-50">
                  <option value="">-- กรุณาเลือกชื่อของนักเรียน --</option>
                  ${optionsHtml}
                </select>
              </div>

              <div>
                <label for="national-id-input" class="block text-sm font-extrabold text-slate-700 mb-1.5">
                  <i class="fa-solid fa-id-card text-indigo-600 mr-1"></i> เลขประจำตัวประชาชน 13 หลัก
                </label>
                <div class="relative">
                  <input
                    id="national-id-input"
                    type="${state.showIdText ? 'text' : 'password'}"
                    inputmode="numeric"
                    maxlength="17"
                    autocomplete="off"
                    placeholder="กรอกเลขบัตรประจำตัวประชาชน 13 หลัก"
                    value="${escapeHtml(state.loginTypedId)}"
                    class="w-full rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none pl-4 pr-12 py-3 text-base font-bold tracking-wider bg-slate-50"
                  />
                  <button type="button" id="toggle-id-vis" class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-700 p-1.5" aria-label="แสดงหรือซ่อนเลขบัตร">
                    <i class="fa-solid ${state.showIdText ? 'fa-eye-slash' : 'fa-eye'}"></i>
                  </button>
                </div>
                <p class="text-xs text-slate-500 mt-1.5">กรอกเฉพาะตัวเลข 13 หลัก (ไม่ต้องเว้นวรรคหรือใส่ขีด)</p>
              </div>

              ${state.loginError ? `
                <div class="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 text-sm font-bold flex items-center gap-2">
                  <i class="fa-solid fa-triangle-exclamation flex-none"></i>
                  <span>${escapeHtml(state.loginError)}</span>
                </div>
              ` : ''}

              <button type="submit" class="btn-3d btn-mint w-full text-lg py-3.5 mt-1">
                <i class="fa-solid fa-right-to-bracket"></i> เข้าสู่บทเรียน
              </button>
            </form>
          </div>
        </div>
      `;

      const selectEl = document.getElementById('student-select');
      const inputEl = document.getElementById('national-id-input');
      const visBtn = document.getElementById('toggle-id-vis');
      const formEl = document.getElementById('login-form');

      selectEl.addEventListener('change', (e) => { state.loginSelectedId = e.target.value; state.loginError = ''; });
      inputEl.addEventListener('input', (e) => { state.loginTypedId = e.target.value; state.loginError = ''; });
      visBtn.addEventListener('click', () => { state.showIdText = !state.showIdText; renderLogin(); });
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const selectedId = selectEl.value;
        const cleanTyped = inputEl.value.replace(/[^0-9]/g, '');
        state.loginSelectedId = selectedId;
        state.loginTypedId = inputEl.value;

        if (!selectedId) {
          playTone('wrong');
          state.loginError = 'กรุณาเลือกชื่อนักเรียนก่อนครับ';
          renderLogin(); return;
        }
        if (cleanTyped.length !== 13) {
          playTone('wrong');
          state.loginError = 'กรุณากรอกเลขประจำตัวประชาชนให้ครบ 13 หลักครับ';
          renderLogin(); return;
        }
        const matchedStudent = STUDENTS.find(s => s.code === selectedId);
        if (!matchedStudent || sha256Pure(ID_SALT + cleanTyped) !== matchedStudent.idHash) {
          playTone('wrong');
          state.loginError = 'เลขประจำตัวประชาชนไม่ตรงกับชื่อนักเรียนที่เลือก กรุณาตรวจสอบอีกครั้งครับ';
          renderLogin(); return;
        }

        const student = { id: matchedStudent.code, name: matchedStudent.name };
        state.student = student;
        state.loginError = '';
        state.view = 'chapters';
        subscribeStudentFirebase(student.id);
        playTone('correct');
        showToast(`ยินดีต้อนรับ ${student.name}`, 'fa-hand-sparkles');
        render();
      });
    }

    // ====== SCREEN 2: CHAPTER SELECTION (1-11 + SCORE & ABILITY DASHBOARD) ======
    function renderChapters() {
      const app = document.getElementById('app');
      const stats = computeOverallStats(state.student.id);

      const cardsHtml = CHAPTER_NOS.map(no => {
        const ch = CHAPTER_DATA[String(no)];
        const unlocked = isChapterUnlocked(state.student.id, no);
        const cp = getChapterProg(state.student.id, no);
        const readCount = cp.readLessons ? cp.readLessons.length : 0;
        const examBest = cp.examBest || cp.examLast;
        const pracBest = cp.practiceBest || cp.practiceLast;
        const masteredCount = getMasteredNums(no, cp).length;
        const totalPrac = ch.practice.length;
        const pracMastered = masteredCount >= totalPrac;
        const perfect = isPerfectExam(cp);
        const byAdmin = !IS_ADMIN && no >= 8 && isAdminUnlocked(no);
        const chAbility = getAbilityLevel(examBest ? examBest.score : null);

        if (unlocked) {
          return `
            <button type="button" data-ch="${no}" class="chapter-card text-left w-full rounded-2xl p-5 bg-white border-2 ${perfect ? 'border-emerald-400' : 'border-[#3b82f6]'} shadow-md hover:shadow-xl hover:-translate-y-0.5 transition relative overflow-hidden">
              <div class="flex items-start justify-between gap-2">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#324a78] to-[#1e2d4f] text-[#63e3c8] flex items-center justify-center text-lg flex-none shadow">
                  <i class="fa-solid ${ch.icon}"></i>
                </div>
                <div class="flex flex-col items-end gap-1">
                  ${perfect ? `
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      <i class="fa-solid fa-crown mr-1"></i>ผ่านเต็ม 100
                    </span>
                  ` : (byAdmin ? `
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-800 border border-indigo-200">
                      <i class="fa-solid fa-chalkboard-user mr-1"></i>ครูปลดล็อคให้แล้ว
                    </span>
                  ` : `
                    <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-sky-100 text-sky-800 border border-sky-200">
                      <i class="fa-solid fa-lock-open mr-1"></i>ปลดล็อคแล้ว
                    </span>
                  `)}
                  ${examBest ? `
                    <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${chAbility.badgeCls}">
                      ${chAbility.label}
                    </span>
                  ` : ''}
                </div>
              </div>
              <div class="mt-3">
                <div class="flex items-center gap-2">
                  <span class="text-xs font-extrabold uppercase tracking-wide text-indigo-600">บทที่ ${no}</span>
                  ${ch.isParallelPractice ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold">ฝึกฝนคู่ขนาน</span>` : ''}
                </div>
                <h3 class="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5 leading-snug">${escapeHtml(ch.title)}</h3>
              </div>
              <div class="mt-3 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5 text-xs font-bold">
                <span class="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-700">เรียนรู้ ${readCount}/${ch.lessons.length}</span>
                <span class="px-2 py-0.5 rounded-lg ${pracMastered ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}">ฝึกฝน: ${pracMastered ? 'ครบ 100%' : `${masteredCount}/${totalPrac} ข้อ`}</span>
                <span class="px-2 py-0.5 rounded-lg bg-purple-50 text-purple-800">สอบจริง: ${examBest ? `${formatScore(examBest.score)}/100` : (pracMastered || IS_ADMIN ? 'พร้อมสอบ' : 'ล็อค')}</span>
              </div>
            </button>
          `;
        }

        return `
          <button type="button" data-ch="${no}" class="chapter-card text-left w-full rounded-2xl p-5 bg-white/80 border border-slate-200 hover:border-slate-300 transition opacity-80">
            <div class="flex items-start justify-between gap-2">
              <div class="w-11 h-11 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center text-lg flex-none">
                <i class="fa-solid ${ch.icon}"></i>
              </div>
              <span class="px-2.5 py-1 rounded-full text-xs font-extrabold bg-slate-100 text-slate-600 border border-slate-200">
                <i class="fa-solid fa-lock mr-1"></i>ล็อคอยู่
              </span>
            </div>
            <div class="mt-3">
              <div class="flex items-center gap-2">
                <span class="text-xs font-extrabold text-slate-400">บทที่ ${no}</span>
                ${ch.isParallelPractice ? `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold">ฝึกฝนคู่ขนาน</span>` : ''}
              </div>
              <h3 class="text-base font-bold text-slate-600 mt-0.5 leading-snug">${escapeHtml(ch.title)}</h3>
            </div>
            <div class="mt-3 pt-2.5 border-t border-slate-100 text-xs font-bold text-rose-600">
              <i class="fa-solid fa-key mr-1"></i>${no === 8
                ? `สอบจริง บทที่ 1–7 ให้เต็ม 100 ครบทุกบทเพื่อปลดล็อค (ขาดบทที่ ${getMissingBefore8(state.student.id).join(', ')})`
                : `สอบจริง บทที่ ${no - 1} ให้ได้เต็ม 100 เพื่อปลดล็อค`}
            </div>
          </button>
        `;
      }).join('');

      const avgDisplay = stats.avgExam !== null ? `${formatScore(stats.avgExam)} / 100` : 'ยังไม่เคยสอบ';

      app.innerHTML = `
        ${renderTopNav(null)}

        <!-- Hero + Score & Ability Dashboard -->
        <div class="sync19-game mb-5">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div class="sync19-brand mb-1.5">
                <span class="dot"></span>
                <span>O-NET คณิตศาสตร์ ป.6 • บทเรียนทั้งหมด 11 บท</span>
              </div>
              <h1 class="text-2xl sm:text-3xl font-extrabold">เลือกบทเรียนที่ต้องการทบทวน</h1>
              <p class="text-blue-100/90 text-sm mt-1">ปลดล็อคบทที่ 1–7 พร้อมเรียนทันที • สอบจริงบทที่ 1–7 ให้ได้เต็ม 100 ครบทุกบทเพื่อปลดล็อคบทที่ 8 และสอบเต็มทีละบทเพื่อปลดล็อคบทที่ 9–11</p>
            </div>
          </div>

          <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            <div class="rounded-2xl bg-white/12 border border-white/20 p-3.5">
              <div class="text-xs font-bold text-blue-100">ระดับความสามารถ</div>
              <div class="mt-1 flex items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-sm font-extrabold border ${stats.ability.badgeCls}">
                  <i class="fa-solid ${stats.ability.icon} mr-1"></i>${stats.ability.label}
                </span>
              </div>
              <div class="text-[11px] text-blue-100/80 mt-1">${stats.ability.sub}</div>
            </div>

            <div class="rounded-2xl bg-white/12 border border-white/20 p-3.5">
              <div class="text-xs font-bold text-blue-100">คะแนนเฉลี่ยสอบจริง</div>
              <div class="text-xl sm:text-2xl font-extrabold text-[#63e3c8] mt-0.5">${avgDisplay}</div>
              <div class="text-[11px] text-blue-100/80 mt-0.5">สอบแล้ว ${stats.examTested} จาก 11 บท</div>
            </div>

            <div class="rounded-2xl bg-white/12 border border-white/20 p-3.5">
              <div class="text-xs font-bold text-blue-100">คะแนนรวมสอบจริง</div>
              <div class="text-xl sm:text-2xl font-extrabold text-[#ffd16f] mt-0.5">${formatScore(stats.examTotalScore)} <span class="text-xs font-bold text-blue-100">/ 1,100</span></div>
              <div class="text-[11px] text-blue-100/80 mt-0.5">เต็ม 100 แล้ว ${stats.examPerfectCount} บท</div>
            </div>

            <div class="rounded-2xl bg-white/12 border border-white/20 p-3.5">
              <div class="text-xs font-bold text-blue-100">บทที่ปลดล็อคแล้ว</div>
              <div class="text-xl sm:text-2xl font-extrabold text-white mt-0.5">${stats.unlockedCount} / 11 บท</div>
              <div class="text-[11px] text-blue-100/80 mt-0.5">ฝึกฝนแล้ว ${stats.practiceTested} บท</div>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${cardsHtml}
        </div>
      `;

      bindTopNav(null);
      document.querySelectorAll('.chapter-card').forEach(btn => {
        btn.addEventListener('click', () => {
          const no = Number(btn.dataset.ch);
          playTone('click');
          if (isChapterUnlocked(state.student.id, no)) {
            state.activeCh = no;
            state.view = 'hub';
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            if (no === 8) {
              const miss = getMissingBefore8(state.student.id);
              showToast(`ต้องสอบจริงบทที่ 1–7 ให้ได้เต็ม 100 ครบทุกบทก่อน (ยังขาดบทที่ ${miss.join(', ')})`, 'fa-lock');
            } else {
              showToast(`ต้องทำคะแนนสอบจริง บทที่ ${no - 1} ให้ได้เต็ม 100 คะแนนก่อน จึงจะปลดล็อคบทที่ ${no} ได้ครับ`, 'fa-lock');
            }
          }
        });
      });
    }

    // ====== SCREEN 3: CHAPTER HUB (3 BUTTONS) ======
    function renderHub() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      const cp = getChapterProg(state.student.id, ch.no);
      const readCount = cp.readLessons ? cp.readLessons.length : 0;
      const pracBest = cp.practiceBest || cp.practiceLast;
      const examBest = cp.examBest || cp.examLast;
      const masteredNums = getMasteredNums(ch.no, cp);
      const masteredCount = masteredNums.length;
      const totalPrac = ch.practice.length;
      const missedCount = totalPrac - masteredCount;
      const pracMastered = masteredCount >= totalPrac;
      const canExam = IS_ADMIN || pracMastered;
      const chAbility = getAbilityLevel(examBest ? examBest.score : null);
      const practiceLabel = ch.isParallelPractice ? 'ชุดฝึกฝนคู่ขนาน' : 'ชุดที่ 1';

      app.innerHTML = `
        ${renderTopNav({ label: 'เลือกบทเรียน' })}

        <div class="sync19-game mb-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div class="sync19-brand">
              <span class="dot"></span>
              <span>บทที่ ${ch.no} • คณิตศาสตร์ ป.6</span>
            </div>
            <span class="px-3 py-1 rounded-full text-xs font-extrabold border ${chAbility.badgeCls}">
              <i class="fa-solid ${chAbility.icon} mr-1"></i>ระดับความสามารถบทนี้: ${chAbility.label}
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold">${escapeHtml(ch.title)}</h1>
          <p class="text-blue-100/90 mt-1 text-sm sm:text-base">
            แนะนำให้เริ่มจาก <b>เรียนรู้เนื้อหา</b> ก่อน แล้วจึงทำ <b>ฝึกฝน (${practiceLabel})</b> และปิดท้ายด้วย <b>สอบจริง (ชุดที่ 2)</b>
            ${ch.no <= 7 && !isChapterUnlocked(state.student.id, 8)
              ? `<br><span class="text-[#ffd16f] font-bold">★ สอบจริงบทที่ 1–7 ให้ได้เต็ม 100 ครบทุกบท เพื่อปลดล็อคบทที่ 8 (ยังขาดบทที่ ${getMissingBefore8(state.student.id).join(', ')})</span>`
              : (ch.no >= 8 && ch.no < 11 && !isChapterUnlocked(state.student.id, ch.no + 1)
                ? `<br><span class="text-[#ffd16f] font-bold">★ ทำสอบจริงบทนี้ให้ได้เต็ม 100 คะแนน เพื่อปลดล็อคบทที่ ${ch.no + 1}</span>`
                : '')}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
          <!-- ปุ่มที่ 1: เรียนรู้ -->
          <div class="bg-white rounded-2xl p-6 border-2 border-sky-200 shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="w-14 h-14 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl">
                  <i class="fa-solid fa-book-open-reader"></i>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-extrabold bg-sky-50 text-sky-700 border border-sky-200">ขั้นตอนที่ 1</span>
              </div>
              <h2 class="text-2xl font-extrabold text-slate-900">1. เรียนรู้</h2>
              <p class="text-slate-600 mt-1.5 text-sm leading-relaxed">ทบทวนเนื้อหา หลักคิด ตัวอย่างทีละขั้น จุดที่ควรตรวจ และสรุปสูตรทั้ง ${ch.lessons.length} หัวข้อก่อนเริ่มทำโจทย์</p>
              <div class="mt-4 text-xs font-bold text-sky-700 bg-sky-50 rounded-xl px-3 py-2">
                <i class="fa-solid fa-check-double mr-1"></i> อ่านแล้ว ${readCount} จาก ${ch.lessons.length} หัวข้อ
              </div>
            </div>
            <button type="button" id="go-learn-btn" class="btn-3d btn-mint w-full mt-5 text-base py-3.5">
              <i class="fa-solid fa-book-open"></i> เข้าสู่โหมดเรียนรู้
            </button>
          </div>

          <!-- ปุ่มที่ 2: ฝึกฝน -->
          <div class="bg-white rounded-2xl p-6 border-2 ${pracMastered ? 'border-emerald-300' : 'border-amber-200'} shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="w-14 h-14 rounded-2xl ${pracMastered ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} flex items-center justify-center text-2xl">
                  <i class="fa-solid ${pracMastered ? 'fa-circle-check' : 'fa-dumbbell'}"></i>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-extrabold ${pracMastered ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-amber-50 text-amber-800 border-amber-200'} border">ขั้นตอนที่ 2 • สุ่มข้อ</span>
              </div>
              <h2 class="text-2xl font-extrabold text-slate-900">2. ฝึกฝน</h2>
              <p class="text-slate-600 mt-1.5 text-sm leading-relaxed">
                ${ch.isParallelPractice
                  ? 'สุ่มลำดับข้อสอบคู่ขนานทีละข้อ (15 ข้อ) พร้อมเฉลยวิธีคิดทีละขั้น — ทำถูกครบ 15 ข้อเพื่อปลดล็อคสอบจริง'
                  : 'สุ่มลำดับโจทย์ชุดที่ 1 ทีละข้อ (15 ข้อ) พร้อมเฉลยวิธีคิดทีละขั้น — ทำถูกครบ 15 ข้อเพื่อปลดล็อคสอบจริง'}
              </p>
              <div class="mt-4 text-xs font-bold ${pracMastered ? 'text-emerald-800 bg-emerald-50' : 'text-amber-800 bg-amber-50'} rounded-xl px-3 py-2">
                <i class="fa-solid ${pracMastered ? 'fa-crown' : 'fa-star'} mr-1"></i>
                ${pracMastered
                  ? `ฝึกถูกครบ ${totalPrac}/${totalPrac} ข้อ (100%) — ปลดล็อคสอบจริงแล้ว!`
                  : `สะสมถูกแล้ว ${masteredCount}/${totalPrac} ข้อ (${Math.round((masteredCount / totalPrac) * 100)}%) • เหลืออีก ${missedCount} ข้อ`}
              </div>
            </div>
            <div class="mt-5 space-y-2.5">
              ${masteredCount > 0 && !pracMastered ? `
                <button type="button" id="go-practice-missed-btn" class="btn-3d btn-amber w-full text-base py-3.5">
                  <i class="fa-solid fa-bullseye"></i> ฝึกซ้ำเฉพาะข้อที่ผิด (เหลือ ${missedCount} ข้อ)
                </button>
                <button type="button" id="go-practice-btn" class="btn-3d btn-white w-full text-sm py-2.5">
                  <i class="fa-solid fa-shuffle"></i> ฝึกใหม่ทั้งหมด 15 ข้อ (สุ่มข้อ)
                </button>
              ` : `
                <button type="button" id="go-practice-btn" class="btn-3d btn-amber w-full text-base py-3.5">
                  <i class="fa-solid fa-shuffle"></i> เริ่มฝึกฝน (${practiceLabel} • สุ่มข้อ)
                </button>
              `}
            </div>
          </div>

          <!-- ปุ่มที่ 3: สอบจริง -->
          <div class="bg-white rounded-2xl p-6 border-2 ${canExam ? 'border-purple-200' : 'border-slate-200 opacity-90'} shadow-md flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between mb-4">
                <div class="w-14 h-14 rounded-2xl ${canExam ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-400'} flex items-center justify-center text-2xl">
                  <i class="fa-solid ${canExam ? 'fa-file-pen' : 'fa-lock'}"></i>
                </div>
                <span class="px-3 py-1 rounded-full text-xs font-extrabold border ${canExam ? 'bg-purple-50 text-purple-800 border-purple-200' : 'bg-slate-100 text-slate-600 border-slate-200'}">
                  ${canExam ? 'ขั้นตอนที่ 3 • ชุดที่ 2' : 'ล็อคอยู่ • ต้องฝึกครบ 100%'}
                </span>
              </div>
              <h2 class="text-2xl font-extrabold text-slate-900">3. สอบจริง</h2>
              <p class="text-slate-600 mt-1.5 text-sm leading-relaxed">
                ${canExam
                  ? 'ทำข้อสอบชุดที่ 2 รวดเดียว 15 ข้อแล้วกดส่งทีเดียว เพื่อวัดความเข้าใจจริง (ระบบแจ้งเฉพาะคะแนนและระดับ)'
                  : `ต้องฝึกฝนบทนี้ให้ถูกครบทั้ง ${totalPrac} ข้อ (100%) ก่อนจึงจะปลดล็อคข้อสอบจริงชุดที่ 2 ได้`}
              </p>
              <div class="mt-4 text-xs font-bold ${canExam ? 'text-purple-800 bg-purple-50' : 'text-rose-700 bg-rose-50'} rounded-xl px-3 py-2">
                ${canExam
                  ? `<i class="fa-solid fa-award mr-1"></i> สูงสุด: ${examBest ? `ได้ ${formatScore(examBest.score)}/100 คะแนน (${examBest.correctCount}/15 ข้อ)` : 'พร้อมสอบจริงแล้ว'}`
                  : `<i class="fa-solid fa-key mr-1"></i> ปัจจุบันฝึกถูกแล้ว ${masteredCount}/${totalPrac} ข้อ (เหลืออีก ${missedCount} ข้อ)`}
              </div>
            </div>
            <button type="button" id="go-exam-btn" class="btn-3d ${canExam ? 'btn-purple' : 'btn-white'} w-full mt-5 text-base py-3.5 ${canExam ? '' : 'opacity-75'}">
              <i class="fa-solid ${canExam ? 'fa-clipboard-check' : 'fa-lock'}"></i> ${canExam ? 'เริ่มสอบจริง (ชุดที่ 2)' : 'ล็อคอยู่ (ฝึกให้ครบ 100% ก่อน)'}
            </button>
          </div>
        </div>
      `;

      bindTopNav(() => { state.view = 'chapters'; render(); });

      document.getElementById('go-learn-btn').addEventListener('click', () => {
        playTone('click');
        state.lessonIdx = 0;
        markLessonRead(ch.no, 0);
        state.view = 'learn';
        render();
      });
      const missedBtn = document.getElementById('go-practice-missed-btn');
      if (missedBtn) {
        missedBtn.addEventListener('click', () => { playTone('click'); startPractice('missed'); });
      }
      document.getElementById('go-practice-btn').addEventListener('click', () => { playTone('click'); startPractice('all'); });
      document.getElementById('go-exam-btn').addEventListener('click', () => {
        playTone('click');
        if (!canExam) {
          showToast(`ต้องฝึกฝนบทนี้ให้ถูกครบ ${totalPrac}/${totalPrac} ข้อ (100%) ก่อนจึงจะเข้าสอบจริงได้ (เหลืออีก ${missedCount} ข้อ)`, 'fa-lock');
          return;
        }
        startExam();
      });
    }

    // ====== MODE 1: LEARN ======
    function markLessonRead(chNo, idx) {
      if (!state.student) return;
      updateChapterProg(state.student.id, chNo, cur => {
        const set = new Set(cur.readLessons || []);
        set.add(idx);
        return { ...cur, readLessons: Array.from(set).sort((a, b) => a - b) };
      });
    }

    function getLessonTitle(html, idx) {
      const m = html.match(/<h1>(.*?)<\/h1>/);
      const t = m ? m[1].replace(/<[^>]+>/g, '') : `หัวข้อที่ ${idx + 1}`;
      return idx === 7 ? `MEMORY: ${t}` : `0${idx + 1} ${t}`;
    }

    function renderLearn() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      const cp = getChapterProg(state.student.id, ch.no);
      const readSet = new Set(cp.readLessons || []);
      const idx = state.lessonIdx;

      const tabsHtml = ch.lessons.map((html, i) => {
        const active = i === idx;
        const done = readSet.has(i);
        return `
          <button type="button" data-lidx="${i}" class="lesson-tab px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 border ${
            active
              ? 'bg-[#273c68] text-white border-[#273c68] shadow'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
          }">
            ${done ? `<i class="fa-solid fa-circle-check ${active ? 'text-[#63e3c8]' : 'text-emerald-500'}"></i>` : ''}
            <span>${escapeHtml(getLessonTitle(html, i))}</span>
          </button>
        `;
      }).join('');

      app.innerHTML = `
        ${renderTopNav({ label: `กลับหน้าบทที่ ${ch.no}` })}

        <div class="sync19-game mb-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="sync19-brand">
              <span class="dot"></span>
              <span>โหมดเรียนรู้ • บทที่ ${ch.no} ${escapeHtml(ch.title)}</span>
            </div>
            <span class="px-3 py-1 rounded-full bg-white/15 text-xs font-extrabold">หัวข้อที่ ${idx + 1} / ${ch.lessons.length}</span>
          </div>
          <div class="sync-progress-track mt-3">
            <div class="sync-progress-fill" style="width:${((idx + 1) / ch.lessons.length) * 100}%"></div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2 mb-4">${tabsHtml}</div>

        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 lesson-body">
          ${ch.lessons[idx]}
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 mt-5">
          <button type="button" id="lesson-prev" class="btn-3d btn-white px-5 py-3" ${idx === 0 ? 'disabled' : ''}>
            <i class="fa-solid fa-chevron-left"></i> หัวข้อก่อนหน้า
          </button>
          ${idx < ch.lessons.length - 1 ? `
            <button type="button" id="lesson-next" class="btn-3d btn-mint px-6 py-3">
              หัวข้อถัดไป <i class="fa-solid fa-chevron-right"></i>
            </button>
          ` : `
            <button type="button" id="lesson-to-practice" class="btn-3d btn-amber px-6 py-3">
              ไปโหมดฝึกฝน (${ch.isParallelPractice ? 'ชุดคู่ขนาน' : 'ชุดที่ 1'}) <i class="fa-solid fa-arrow-right"></i>
            </button>
          `}
        </div>
      `;

      bindTopNav(() => { state.view = 'hub'; render(); });

      document.querySelectorAll('.lesson-tab').forEach(btn => {
        btn.addEventListener('click', () => {
          playTone('click');
          state.lessonIdx = Number(btn.dataset.lidx);
          markLessonRead(ch.no, state.lessonIdx);
          render();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      const prevBtn = document.getElementById('lesson-prev');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          if (state.lessonIdx > 0) {
            playTone('click');
            state.lessonIdx--;
            markLessonRead(ch.no, state.lessonIdx);
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
      const nextBtn = document.getElementById('lesson-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (state.lessonIdx < ch.lessons.length - 1) {
            playTone('click');
            state.lessonIdx++;
            markLessonRead(ch.no, state.lessonIdx);
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
      const toPracticeBtn = document.getElementById('lesson-to-practice');
      if (toPracticeBtn) {
        toPracticeBtn.addEventListener('click', () => { playTone('click'); startPractice(); });
      }
    }

    // ====== MODE 2: PRACTICE (Shuffled Questions & Choices + Retry Missed Only) ======
    function startPractice(mode = 'all') {
      const ch = getActiveChapterObj();
      let pool = ch.practice.slice();
      let actualMode = 'all';
      if (mode === 'missed' && state.student) {
        const missedPool = getMissedPracticeQuestions(state.student.id, ch.no);
        if (missedPool.length > 0) {
          pool = missedPool;
          actualMode = 'missed';
        }
      }
      state.practiceMode = actualMode;
      state.practiceQueue = shuffleArray(pool).map(q => preparePracticeQuestion(q));
      state.practiceIdx = 0;
      state.practiceAnswers = [];
      state.practiceRevealed = false;
      state.practiceNumInput = '';
      state.view = 'practice';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function submitPracticeAnswer(chosenVal) {
      const ch = getActiveChapterObj();
      const q = state.practiceQueue[state.practiceIdx];
      let isCorrect = false;
      if (q.type === 'mcq') {
        isCorrect = Number(chosenVal) === q.answerIndex;
      } else {
        const parsed = parseNumAnswer(chosenVal);
        const expected = parseNumAnswer(q.answer);
        isCorrect = parsed !== null && expected !== null && Math.abs(parsed - expected) < 1e-6;
      }

      state.practiceAnswers[state.practiceIdx] = {
        n: q.n,
        topic: q.topic,
        chosen: chosenVal,
        isCorrect,
        points: isCorrect ? q.points : 0
      };
      if (isCorrect && state.student) {
        updateChapterProg(state.student.id, ch.no, cur => {
          const set = new Set(getMasteredNums(ch.no, cur));
          set.add(q.n);
          const nextMastered = Array.from(set).sort((a, b) => a - b);
          let nextBest = cur.practiceBest;
          if (nextMastered.length >= ch.practice.length) {
            nextBest = { correct: ch.practice.length, total: ch.practice.length, score: 100, at: new Date().toLocaleString('th-TH') };
          }
          return { ...cur, masteredNums: nextMastered, practiceBest: nextBest };
        });
      }
      state.practiceRevealed = true;
      playTone(isCorrect ? 'correct' : 'wrong');
      render();
    }

    function confirmPracticeChoice(chosenVal, previewHtml) {
      const ch = getActiveChapterObj();
      const totalQ = state.practiceQueue.length;
      playTone('click');
      openModal({
        badge: `บทที่ ${ch.no} • ข้อที่ ${state.practiceIdx + 1} / ${totalQ}`,
        title: 'ยืนยันการส่งคำตอบนี้หรือไม่?',
        highlightHtml: previewHtml,
        message: 'เมื่อยืนยันแล้ว ระบบจะตรวจและแสดงเฉลยพร้อมแนวคิดทีละขั้นทันที',
        cancelText: 'เปลี่ยนคำตอบ',
        confirmText: 'ยืนยันส่งคำตอบ',
        confirmClass: 'btn-mint',
        onConfirm: () => submitPracticeAnswer(chosenVal)
      });
    }

    function renderPractice() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      if (!state.practiceQueue || state.practiceQueue.length === 0) {
        startPractice('all');
        return;
      }
      const q = state.practiceQueue[state.practiceIdx];
      const totalQ = state.practiceQueue.length;
      const ansRec = state.practiceAnswers[state.practiceIdx];
      const revealed = state.practiceRevealed && !!ansRec;

      const currentScore = state.practiceAnswers.reduce((s, a) => s + (a ? a.points : 0), 0);
      const correctSoFar = state.practiceAnswers.filter(a => a && a.isCorrect).length;
      const soundIcon = state.soundOn ? 'fa-volume-high' : 'fa-volume-xmark';
      const soundText = state.soundOn ? 'เสียง เปิด' : 'เสียง ปิด';
      const setTag = ch.isParallelPractice ? 'ชุดฝึกฝนคู่ขนาน' : 'ชุดที่ 1';

      let answerAreaHtml = '';
      if (q.type === 'mcq') {
        const buttonsHtml = q.opts.map((opt, idx) => {
          let extraCls = '';
          let statusIcon = '';
          if (revealed) {
            if (idx === q.answerIndex) {
              extraCls = 'is-correct';
              statusIcon = '<i class="fa-solid fa-circle-check ml-auto text-xl"></i>';
            } else if (idx === Number(ansRec.chosen) && !ansRec.isCorrect) {
              extraCls = 'is-wrong';
              statusIcon = '<i class="fa-solid fa-circle-xmark ml-auto text-xl"></i>';
            } else {
              extraCls = 'is-dim';
            }
          }
          return `
            <button type="button" data-opt="${idx}" class="sync19-choice choice-${idx} ${extraCls}" ${revealed ? 'disabled' : ''}>
              <span class="badge-letter">${LETTERS[idx]}</span>
              <span class="flex-1 leading-snug">${opt}</span>
              ${statusIcon}
            </button>
          `;
        }).join('');
        answerAreaHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">${buttonsHtml}</div>`;
      } else {
        answerAreaHtml = `
          <div class="bg-white/12 border border-white/25 rounded-2xl p-5 max-w-xl mx-auto">
            <label for="practice-num-input" class="block text-sm font-bold text-blue-100 mb-2">
              <i class="fa-solid fa-keyboard mr-1 text-[#63e3c8]"></i> ข้อเติมคำตอบ (พิมพ์เฉพาะตัวเลข)
            </label>
            <div class="flex flex-col sm:flex-row gap-3">
              <input
                id="practice-num-input"
                type="text"
                inputmode="decimal"
                placeholder="พิมพ์คำตอบที่นี่..."
                value="${escapeHtml(revealed ? String(ansRec.chosen) : state.practiceNumInput)}"
                ${revealed ? 'disabled' : ''}
                class="flex-1 rounded-xl bg-white text-[#1c2c4c] font-extrabold text-xl px-4 py-3.5 focus:outline-none focus:ring-4 focus:ring-[#63e3c8]/50"
              />
              ${!revealed ? `
                <button type="button" id="practice-num-submit" class="btn-3d btn-mint px-6 py-3.5 text-base whitespace-nowrap">
                  <i class="fa-solid fa-paper-plane"></i> ส่งคำตอบ
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }

      let feedbackHtml = '';
      if (revealed) {
        const correctText = q.type === 'mcq'
          ? `ตัวเลือก ${LETTERS[q.answerIndex]} : ${q.opts[q.answerIndex]}`
          : `${q.answer}`;

        const stepsHtml = (q.work || []).map((st, si) => `
          <div class="flex items-start gap-3 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
            <span class="w-7 h-7 rounded-full bg-[#2b4270] text-white font-extrabold text-xs flex items-center justify-center flex-none mt-0.5">${si + 1}</span>
            <div class="text-slate-800 font-semibold leading-relaxed">${st}</div>
          </div>
        `).join('');

        feedbackHtml = `
          <div class="mt-5 bg-white text-[#1c2c4c] rounded-2xl p-5 shadow-xl border-2 ${ansRec.isCorrect ? 'border-emerald-400' : 'border-rose-300'}">
            <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div class="flex items-center gap-2.5">
                <div class="w-10 h-10 rounded-xl flex items-center justify-center text-xl ${ansRec.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                  <i class="fa-solid ${ansRec.isCorrect ? 'fa-circle-check' : 'fa-lightbulb'}"></i>
                </div>
                <div>
                  <div class="font-extrabold text-lg ${ansRec.isCorrect ? 'text-emerald-700' : 'text-rose-700'}">
                    ${ansRec.isCorrect ? `ถูกต้อง! เก่งมาก (+${formatScore(q.points)} คะแนน)` : 'ยังไม่ถูกต้อง มาดูแนวคิดทีละขั้นกันนะ'}
                  </div>
                  <div class="text-sm font-bold text-slate-600">คำตอบที่ถูกต้อง: <span class="text-emerald-700">${correctText}</span></div>
                </div>
              </div>
              <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold">${escapeHtml(q.topic)}</span>
            </div>

            <div class="mt-4">
              <div class="text-sm font-extrabold text-[#2b4270] mb-2.5 flex items-center gap-1.5">
                <i class="fa-solid fa-list-ol text-indigo-600"></i> แนวคิดทีละขั้น
              </div>
              <div class="space-y-2">${stepsHtml}</div>
            </div>

            ${q.test ? `
              <div class="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-sm text-emerald-900">
                <b><i class="fa-solid fa-check-double mr-1"></i>ตรวจคำตอบ:</b> ${q.test}
              </div>
            ` : ''}

            ${q.warning ? `
              <div class="mt-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-sm text-amber-900">
                <b><i class="fa-solid fa-triangle-exclamation mr-1"></i>จุดควรระวัง:</b> ${q.warning}
              </div>
            ` : ''}

            <div class="mt-5 flex justify-end">
              <button type="button" id="practice-next-btn" class="btn-3d ${state.practiceIdx < totalQ - 1 ? 'btn-mint' : 'btn-amber'} px-7 py-3 text-base">
                ${state.practiceIdx < totalQ - 1
                  ? 'ข้อถัดไป <i class="fa-solid fa-arrow-right"></i>'
                  : 'ดูสรุปผลการฝึกฝน <i class="fa-solid fa-trophy"></i>'}
              </button>
            </div>
          </div>
        `;
      }

      app.innerHTML = `
        <div class="sync19-game">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div class="sync19-brand">
              <span class="dot"></span>
              <span>MKM QUIZ • ${state.practiceMode === 'missed' ? 'ฝึกซ้ำเฉพาะข้อที่ผิด' : 'โหมดฝึกฝน (สุ่มข้อ)'} บทที่ ${ch.no} (${setTag})</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="practice-sound-btn" class="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition">
                <i class="fa-solid ${soundIcon} text-[#63e3c8]"></i> ${soundText}
              </button>
              <button type="button" id="practice-exit-btn" class="px-3.5 py-1.5 rounded-xl bg-[#e05270] hover:bg-[#cf3f5e] text-white text-xs sm:text-sm font-extrabold shadow transition">
                ออกจากการฝึก
              </button>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-blue-100 mb-2">
            <div class="flex items-center gap-2">
              <span class="px-3 py-1 rounded-full bg-white/15">ข้อที่ ${state.practiceIdx + 1} / ${totalQ}</span>
              <span class="px-3 py-1 rounded-full bg-white/15">${q.type === 'mcq' ? 'เลือกตอบ 4 ตัวเลือก' : 'เติมตัวเลข'} • ${formatScore(q.points)} คะแนน</span>
            </div>
            <span class="px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
              ถูกแล้ว ${correctSoFar} ข้อ • ${formatScore(currentScore)} คะแนน
            </span>
          </div>

          <div class="sync-progress-track mb-4">
            <div class="sync-progress-fill" style="width:${((state.practiceIdx + (revealed ? 1 : 0)) / totalQ) * 100}%"></div>
          </div>

          <div class="sync19-question">
            <div class="text-xs font-bold text-indigo-600 mb-1.5">ข้อที่ ${q.n} • ${escapeHtml(q.topic)}</div>
            <div>${q.stem}</div>
            ${q.svg ? `<div class="q-svg-wrap mt-3">${q.svg}</div>` : ''}
          </div>

          ${answerAreaHtml}
          ${feedbackHtml}
        </div>
      `;

      document.getElementById('practice-sound-btn').addEventListener('click', () => {
        state.soundOn = !state.soundOn;
        if (state.soundOn) playTone('click');
        render();
      });

      document.getElementById('practice-exit-btn').addEventListener('click', () => {
        playTone('click');
        openModal({
          badge: 'ออกจากการฝึกฝน',
          title: 'ออกจากการฝึกฝนรอบนี้?',
          message: 'หากออกตอนนี้ คำตอบที่ทำค้างไว้ในรอบนี้จะไม่ถูกบันทึก',
          cancelText: 'ทำต่อ',
          confirmText: `ออกกลับหน้าบทที่ ${ch.no}`,
          confirmClass: 'btn-rose',
          onConfirm: () => { state.view = 'hub'; render(); }
        });
      });

      if (!revealed) {
        if (q.type === 'mcq') {
          document.querySelectorAll('.sync19-choice[data-opt]').forEach(btn => {
            btn.addEventListener('click', () => {
              const idx = Number(btn.dataset.opt);
              const previewHtml = `
                <div class="rounded-xl p-3 bg-indigo-50 border border-indigo-200 flex items-center gap-3 justify-center font-extrabold text-indigo-950 text-lg">
                  <span class="w-9 h-9 rounded-lg bg-indigo-600 text-white grid place-items-center flex-none">${LETTERS[idx]}</span>
                  <span>${q.opts[idx]}</span>
                </div>
              `;
              confirmPracticeChoice(idx, previewHtml);
            });
          });
        } else {
          const numIn = document.getElementById('practice-num-input');
          const subBtn = document.getElementById('practice-num-submit');
          numIn.addEventListener('input', (e) => { state.practiceNumInput = e.target.value; });
          const triggerNumConfirm = () => {
            const val = numIn.value.trim();
            if (parseNumAnswer(val) === null) {
              playTone('wrong');
              showToast('กรุณาพิมพ์คำตอบที่เป็นตัวเลขก่อนส่งครับ', 'fa-triangle-exclamation');
              numIn.focus();
              return;
            }
            const previewHtml = `
              <div class="rounded-xl p-3 bg-indigo-50 border border-indigo-200 text-center font-extrabold text-indigo-950 text-xl">
                คำตอบที่พิมพ์: ${escapeHtml(val)}
              </div>
            `;
            confirmPracticeChoice(val, previewHtml);
          };
          subBtn.addEventListener('click', triggerNumConfirm);
          numIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); triggerNumConfirm(); } });
        }
      } else {
        document.getElementById('practice-next-btn').addEventListener('click', () => {
          playTone('click');
          if (state.practiceIdx < totalQ - 1) {
            state.practiceIdx++;
            state.practiceRevealed = false;
            state.practiceNumInput = '';
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            const totalScore = state.practiceAnswers.reduce((s, a) => s + (a ? a.points : 0), 0);
            const correctCount = state.practiceAnswers.filter(a => a && a.isCorrect).length;
            const rec = { correct: correctCount, total: totalQ, score: totalScore, at: new Date().toLocaleString('th-TH') };
            updateChapterProg(state.student.id, ch.no, cur => {
              const mastered = getMasteredNums(ch.no, cur);
              let best = cur.practiceBest;
              if (mastered.length >= ch.practice.length) {
                best = { correct: ch.practice.length, total: ch.practice.length, score: 100, at: new Date().toLocaleString('th-TH') };
              } else if (state.practiceMode === 'all' && (!best || totalScore >= best.score)) {
                best = rec;
              }
              return { ...cur, masteredNums: mastered, practiceLast: rec, practiceBest: best };
            });
            playTone('finish');
            state.view = 'practice_summary';
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    }

    // ====== MODE 2 SUMMARY ======
    function renderPracticeSummary() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      const roundTotal = state.practiceQueue.length || ch.practice.length;
      const correctCount = state.practiceAnswers.filter(a => a && a.isCorrect).length;
      const totalScore = state.practiceAnswers.reduce((s, a) => s + (a ? a.points : 0), 0);
      const cp = getChapterProg(state.student.id, ch.no);
      const masteredCount = getMasteredNums(ch.no, cp).length;
      const fullTotal = ch.practice.length;
      const remainingMissed = getMissedPracticeQuestions(state.student.id, ch.no);
      const pracMastered = remainingMissed.length === 0;
      const canExam = IS_ADMIN || pracMastered;
      const masteryPct = Math.round((masteredCount / fullTotal) * 100);

      const missedHtml = pracMastered
        ? `<div class="rounded-xl bg-emerald-50 border-2 border-emerald-300 p-4 text-emerald-800 font-extrabold text-center"><i class="fa-solid fa-crown mr-1"></i> เยี่ยมมาก! ฝึกถูกครบทั้ง ${fullTotal} ข้อ (100%) — ปลดล็อคโหมดสอบจริงเรียบร้อยแล้ว!</div>`
        : `
          <div class="rounded-xl bg-amber-50 border border-amber-200 p-3.5 mb-3 text-sm font-bold text-amber-900">
            <i class="fa-solid fa-bullseye mr-1"></i>
            ยังเหลืออีก <b>${remainingMissed.length} ข้อ</b> ที่ยังตอบไม่ถูก — กดปุ่ม <b>"ฝึกซ้ำเฉพาะข้อที่ผิด"</b> ด้านล่างเพื่อเก็บให้ครบ 100% และปลดล็อคสอบจริงได้เลย!
          </div>
          <div class="text-sm font-extrabold text-slate-700 mb-2">ข้อที่ยังต้องฝึกแก้ให้ถูก (${remainingMissed.length} ข้อ):</div>
          <div class="space-y-1.5">
            ${remainingMissed.map(m => `
              <div class="flex items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-sm">
                <span class="font-bold text-rose-800">ข้อ ${m.n}: ${escapeHtml(m.topic)}</span>
                <span class="text-xs font-extrabold text-rose-600">ยังไม่ผ่าน</span>
              </div>
            `).join('')}
          </div>
        `;

      app.innerHTML = `
        ${renderTopNav({ label: `กลับหน้าบทที่ ${ch.no}` })}
        <div class="sync19-game max-w-2xl mx-auto">
          <div class="text-center mb-5">
            <div class="sync19-brand justify-center mb-2">
              <span class="dot"></span>
              <span>สรุปผล${state.practiceMode === 'missed' ? 'รอบแก้ข้อที่ผิด' : 'โหมดฝึกฝน'} • บทที่ ${ch.no}</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold">ฝึกฝนจบรอบนี้ (${roundTotal} ข้อ) แล้ว!</h1>
          </div>

          <div class="bg-white text-[#1c2c4c] rounded-2xl p-6 shadow-xl">
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <div class="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-center">
                <div class="text-xs font-bold text-indigo-600">รอบนี้ตอบถูก</div>
                <div class="text-2xl font-extrabold text-indigo-900 mt-1">${correctCount} / ${roundTotal} ข้อ</div>
              </div>
              <div class="rounded-2xl ${pracMastered ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'} border p-4 text-center">
                <div class="text-xs font-bold ${pracMastered ? 'text-emerald-700' : 'text-amber-700'}">สะสมถูกครบแล้ว</div>
                <div class="text-2xl font-extrabold ${pracMastered ? 'text-emerald-800' : 'text-amber-900'} mt-1">${masteredCount} / ${fullTotal} ข้อ (${masteryPct}%)</div>
              </div>
              <div class="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center flex flex-col items-center justify-center">
                <div class="text-xs font-bold text-slate-500">สถานะสอบจริง</div>
                <span class="mt-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${canExam ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-rose-100 text-rose-700 border-rose-200'}">
                  <i class="fa-solid ${canExam ? 'fa-lock-open' : 'fa-lock'} mr-1"></i>${canExam ? 'ปลดล็อคแล้ว' : `เหลืออีก ${remainingMissed.length} ข้อ`}
                </span>
              </div>
            </div>

            ${missedHtml}

            <div class="mt-6 space-y-3">
              ${!pracMastered ? `
                <button type="button" id="sum-retry-missed-btn" class="btn-3d btn-amber w-full py-3.5 text-base">
                  <i class="fa-solid fa-bullseye"></i> ฝึกซ้ำเฉพาะข้อที่ผิด (เหลือ ${remainingMissed.length} ข้อ)
                </button>
              ` : ''}
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button type="button" id="sum-retry-btn" class="btn-3d btn-white py-3 text-sm">
                  <i class="fa-solid fa-shuffle"></i> ฝึกใหม่ทั้งหมด 15 ข้อ
                </button>
                <button type="button" id="sum-learn-btn" class="btn-3d btn-mint py-3 text-sm">
                  <i class="fa-solid fa-book-open"></i> กลับไปทบทวน
                </button>
                <button type="button" id="sum-exam-btn" class="btn-3d ${canExam ? 'btn-purple' : 'btn-white opacity-70'} py-3 text-sm">
                  <i class="fa-solid ${canExam ? 'fa-file-pen' : 'fa-lock'}"></i> ${canExam ? 'ไปสอบจริง (ชุด 2)' : 'สอบจริง (ต้องครบ 100%)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      bindTopNav(() => { state.view = 'hub'; render(); });
      const retryMissedBtn = document.getElementById('sum-retry-missed-btn');
      if (retryMissedBtn) {
        retryMissedBtn.addEventListener('click', () => { playTone('click'); startPractice('missed'); });
      }
      document.getElementById('sum-retry-btn').addEventListener('click', () => { playTone('click'); startPractice('all'); });
      document.getElementById('sum-learn-btn').addEventListener('click', () => { playTone('click'); state.view = 'learn'; render(); });
      document.getElementById('sum-exam-btn').addEventListener('click', () => {
        playTone('click');
        if (!canExam) {
          showToast(`ต้องฝึกฝนให้ถูกครบ ${fullTotal}/${fullTotal} ข้อ (100%) ก่อนจึงจะเข้าสอบจริงได้ครับ`, 'fa-lock');
          return;
        }
        startExam();
      });
    }

    // ====== MODE 3: REAL EXAM (SET 2 — Continuous 1-15, Score & Ability Only) ======
    function startExam() {
      if (!IS_ADMIN && state.student && !isPracticeMastered(state.student.id, state.activeCh)) {
        const miss = getMissedPracticeQuestions(state.student.id, state.activeCh).length;
        showToast(`ต้องฝึกฝนบทนี้ให้ถูกครบ 15/15 ข้อ (100%) ก่อนเข้าสอบจริง (เหลืออีก ${miss} ข้อ)`, 'fa-lock');
        return;
      }
      state.examAnswers = {};
      state.examResult = null;
      state.view = 'exam';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function countExamAnswered() {
      const ch = getActiveChapterObj();
      let c = 0;
      ch.exam.forEach((q, idx) => {
        const v = state.examAnswers[idx];
        if (q.type === 'mcq' && v !== undefined && v !== null) c++;
        if (q.type === 'num' && parseNumAnswer(v) !== null) c++;
      });
      return c;
    }

    function gradeAndFinishExam() {
      const ch = getActiveChapterObj();
      let correctCount = 0;
      let score = 0;
      ch.exam.forEach((q, idx) => {
        const v = state.examAnswers[idx];
        if (q.type === 'mcq') {
          if (v !== undefined && Number(v) === q.answerIndex) {
            correctCount++;
            score += q.points;
          }
        } else {
          const parsed = parseNumAnswer(v);
          const expected = parseNumAnswer(q.answer);
          if (parsed !== null && expected !== null && Math.abs(parsed - expected) < 1e-6) {
            correctCount++;
            score += q.points;
          }
        }
      });

      const targetUnlockCh = ch.no <= 7 ? 8 : (ch.no < 11 ? ch.no + 1 : null);
      const wasUnlockedTarget = targetUnlockCh ? isChapterUnlocked(state.student.id, targetUnlockCh) : true;
      const res = {
        chNo: ch.no,
        correctCount,
        totalQ: ch.exam.length,
        score,
        maxScore: 100,
        submittedAt: new Date().toLocaleString('th-TH'),
        unlockedNextCh: null
      };

      updateChapterProg(state.student.id, ch.no, cur => {
        const best = (!cur.examBest || score >= cur.examBest.score) ? res : cur.examBest;
        return { ...cur, examLast: res, examBest: best };
      });

      if (targetUnlockCh && !wasUnlockedTarget && isChapterUnlocked(state.student.id, targetUnlockCh)) {
        res.unlockedNextCh = targetUnlockCh;
      }

      state.examResult = res;
      playTone('finish');
      state.view = 'exam_result';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderExam() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      const answeredCount = countExamAnswered();

      const questionsHtml = ch.exam.map((q, idx) => {
        const curVal = state.examAnswers[idx];
        let inputHtml = '';
        if (q.type === 'mcq') {
          inputHtml = `<div class="mt-3 space-y-1.5">` + q.opts.map((opt, oi) => {
            const checked = curVal !== undefined && Number(curVal) === oi;
            return `
              <label class="exam-opt-label ${checked ? 'is-selected' : ''}">
                <input type="radio" name="exam_q_${idx}" value="${oi}" ${checked ? 'checked' : ''} class="w-4 h-4 accent-purple-700" />
                <span class="text-base">${opt}</span>
              </label>
            `;
          }).join('') + `</div>`;
        } else {
          inputHtml = `
            <div class="mt-3">
              <input
                type="text"
                inputmode="decimal"
                data-exam-num="${idx}"
                value="${escapeHtml(curVal ?? '')}"
                placeholder="พิมพ์คำตอบที่เป็นตัวเลข..."
                class="w-full sm:w-72 rounded-xl border-2 border-slate-200 focus:border-purple-600 focus:outline-none px-4 py-2.5 text-base font-bold text-slate-800 bg-slate-50"
              />
            </div>
          `;
        }

        return `
          <div class="exam-q-card rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
              <span class="text-xs font-extrabold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                ${q.type === 'mcq' ? 'เลือกตอบ' : 'เติมคำตอบตัวเลข'} • ${formatScore(q.points)} คะแนน
              </span>
            </div>
            <div class="font-extrabold text-[#1c2c4c] text-base sm:text-lg leading-relaxed">
              ${q.n}. ${q.stem}
            </div>
            ${q.svg ? `<div class="q-svg-wrap my-2">${q.svg}</div>` : ''}
            ${inputHtml}
          </div>
        `;
      }).join('');

      app.innerHTML = `
        <div class="sync19-game mb-5 text-center py-6">
          <div class="text-sm font-bold text-blue-200">By Kru Amorn • โรงเรียนบ้านโคกเมือง</div>
          <h1 class="text-xl sm:text-2xl font-extrabold mt-1">สอบจริง บทที่ ${ch.no}: ${escapeHtml(ch.title)} (ชุดที่ 2)</h1>
          <div class="mt-2 inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-bold">
            <span class="px-3 py-1 rounded-full bg-white/15"><i class="fa-solid fa-user mr-1"></i>${escapeHtml(state.student.name)}</span>
            <span id="exam-progress-pill" class="px-3 py-1 rounded-full bg-[#63e3c8]/25 text-[#c7fff3] border border-[#63e3c8]/40">ตอบแล้ว ${answeredCount} / ${ch.exam.length} ข้อ</span>
          </div>
        </div>

        <div class="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-4 sm:p-7">
          <div class="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-100">
            <div>
              <h2 class="text-lg sm:text-xl font-extrabold text-[#1c2c4c]">แบบทดสอบจริง ชุดที่ 2 (จำนวน 15 ข้อ • 100 คะแนน)</h2>
              <p class="text-xs sm:text-sm text-slate-500 mt-0.5">ทำรวดเดียวครบ 15 ข้อแล้วกดปุ่มส่งคำตอบด้านล่าง (ระบบจะแจ้งเฉพาะคะแนนและระดับความสามารถ)</p>
            </div>
            <button type="button" id="exam-cancel-btn" class="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-rose-600 transition">
              <i class="fa-solid fa-circle-xmark"></i> ยกเลิกการทดสอบ
            </button>
          </div>

          <div class="space-y-4">${questionsHtml}</div>

          <div class="mt-7 pt-4 border-t border-slate-100">
            <button type="button" id="exam-submit-btn" class="btn-3d btn-purple w-full py-4 text-lg">
              <i class="fa-solid fa-circle-check"></i> ส่งคำตอบ
            </button>
          </div>
        </div>
      `;

      document.querySelectorAll('input[type="radio"][name^="exam_q_"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
          const idx = Number(e.target.name.replace('exam_q_', ''));
          state.examAnswers[idx] = Number(e.target.value);
          saveSession();
          playTone('click');
          document.querySelectorAll(`input[name="exam_q_${idx}"]`).forEach(r => {
            r.closest('label').classList.toggle('is-selected', r.checked);
          });
          const pill = document.getElementById('exam-progress-pill');
          if (pill) pill.textContent = `ตอบแล้ว ${countExamAnswered()} / ${ch.exam.length} ข้อ`;
        });
      });

      document.querySelectorAll('input[data-exam-num]').forEach(inp => {
        inp.addEventListener('input', (e) => {
          const idx = Number(e.target.dataset.examNum);
          state.examAnswers[idx] = e.target.value;
          saveSession();
          const pill = document.getElementById('exam-progress-pill');
          if (pill) pill.textContent = `ตอบแล้ว ${countExamAnswered()} / ${ch.exam.length} ข้อ`;
        });
      });

      document.getElementById('exam-cancel-btn').addEventListener('click', () => {
        playTone('click');
        openModal({
          badge: 'ยกเลิกการทดสอบ',
          title: 'ต้องการยกเลิกการสอบจริงหรือไม่?',
          message: 'คำตอบที่ทำไว้ทั้งหมดในหน้านี้จะถูกล้างและไม่บันทึกคะแนน',
          cancelText: 'ทำข้อสอบต่อ',
          confirmText: 'ยกเลิกและออก',
          confirmClass: 'btn-rose',
          onConfirm: () => { state.view = 'hub'; render(); }
        });
      });

      document.getElementById('exam-submit-btn').addEventListener('click', () => {
        playTone('click');
        const missing = [];
        ch.exam.forEach((q, idx) => {
          const v = state.examAnswers[idx];
          const ok = q.type === 'mcq' ? (v !== undefined && v !== null) : (parseNumAnswer(v) !== null);
          if (!ok) missing.push(q.n);
        });

        const msgHtml = missing.length === 0
          ? `นักเรียนตอบครบทั้ง <b>${ch.exam.length} ข้อ</b> แล้ว ต้องการยืนยันการส่งข้อสอบจริงใช่หรือไม่?`
          : `นักเรียนยังไม่ได้ตอบข้อที่ <b>${missing.join(', ')}</b> (ตอบแล้ว ${ch.exam.length - missing.length}/${ch.exam.length} ข้อ)<br>ต้องการยืนยันส่งข้อสอบเลยหรือไม่?`;

        openModal({
          badge: `สอบจริง บทที่ ${ch.no} (ชุดที่ 2)`,
          title: 'ยืนยันการส่งข้อสอบจริง',
          messageHtml: msgHtml,
          cancelText: 'กลับไปตรวจสอบ',
          confirmText: 'ยืนยันส่งข้อสอบ',
          confirmClass: 'btn-mint',
          onConfirm: gradeAndFinishExam
        });
      });
    }

    // ====== MODE 3 RESULT (SCORE & ABILITY ONLY — NO ANSWER KEY) ======
    function renderExamResult() {
      const app = document.getElementById('app');
      const ch = getActiveChapterObj();
      const r = state.examResult;
      const ability = getAbilityLevel(r.score);
      const gotFull = r.correctCount >= 15 || Number(r.score) >= 99.99;

      app.innerHTML = `
        ${renderTopNav({ label: `กลับหน้าบทที่ ${ch.no}` })}
        <div class="sync19-game max-w-xl mx-auto mt-2">
          <div class="text-center mb-5">
            <div class="sync19-brand justify-center mb-2">
              <span class="dot"></span>
              <span>ผลการสอบจริง • บทที่ ${ch.no} (ชุดที่ 2)</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold">ส่งข้อสอบเรียบร้อยแล้ว</h1>
            <p class="text-blue-100/90 text-sm mt-1">${escapeHtml(state.student.name)}</p>
          </div>

          <div class="bg-white text-[#1c2c4c] rounded-2xl p-6 sm:p-7 shadow-xl text-center">
            <div class="w-16 h-16 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center text-3xl mx-auto mb-3">
              <i class="fa-solid ${gotFull ? 'fa-crown text-amber-500' : 'fa-award'}"></i>
            </div>
            <div class="text-sm font-bold text-slate-500">คะแนนสอบจริงที่ได้</div>
            <div class="text-5xl font-extrabold text-purple-700 my-2">${formatScore(r.score)} <span class="text-xl text-slate-400 font-bold">/ 100</span></div>
            <div class="flex flex-wrap items-center justify-center gap-2 mt-2">
              <span class="px-4 py-1.5 rounded-full bg-slate-100 text-slate-700 font-extrabold text-sm">
                ตอบถูกต้อง ${r.correctCount} จาก ${r.totalQ} ข้อ
              </span>
              <span class="px-4 py-1.5 rounded-full font-extrabold text-sm border ${ability.badgeCls}">
                <i class="fa-solid ${ability.icon} mr-1"></i>ระดับความสามารถ: ${ability.label}
              </span>
            </div>

            ${r.unlockedNextCh ? `
              <div class="mt-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 text-emerald-900 font-extrabold">
                <i class="fa-solid fa-lock-open text-emerald-600 mr-1"></i>
                ยินดีด้วย! ทำคะแนนเต็ม 100 — ปลดล็อคบทที่ ${r.unlockedNextCh} เรียบร้อยแล้ว!
              </div>
            ` : (ch.no <= 7 && !isChapterUnlocked(state.student.id, 8) ? `
              <div class="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-amber-900 text-sm font-bold">
                <i class="fa-solid fa-key mr-1"></i>
                สอบจริงบทที่ 1–7 ให้ได้เต็ม 100 ครบทุกบท เพื่อปลดล็อคบทที่ 8 (ยังขาดบทที่ ${getMissingBefore8(state.student.id).join(', ')})
              </div>
            ` : (ch.no >= 8 && ch.no < 11 && !isChapterUnlocked(state.student.id, ch.no + 1) ? `
              <div class="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-amber-900 text-sm font-bold">
                <i class="fa-solid fa-key mr-1"></i>
                ทำสอบจริงบทที่ ${ch.no} ให้ได้เต็ม 100 คะแนน เพื่อปลดล็อคบทที่ ${ch.no + 1}
              </div>
            ` : ''))}

            <div class="text-xs text-slate-400 mt-4">บันทึกเมื่อ ${escapeHtml(r.submittedAt)}</div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button type="button" id="res-hub-btn" class="btn-3d btn-mint py-3 text-base">
                <i class="fa-solid fa-house"></i> กลับหน้าบทที่ ${ch.no}
              </button>
              <button type="button" id="res-chapters-btn" class="btn-3d btn-white py-3 text-base">
                <i class="fa-solid fa-layer-group"></i> เลือกบทเรียนอื่น
              </button>
            </div>
          </div>
        </div>
      `;

      bindTopNav(() => { state.view = 'hub'; render(); });
      document.getElementById('res-hub-btn').addEventListener('click', () => { playTone('click'); state.view = 'hub'; render(); });
      document.getElementById('res-chapters-btn').addEventListener('click', () => { playTone('click'); state.view = 'chapters'; render(); });
    }

    // ====== MAIN RENDER ROUTER ======
    function render() {
      saveSession();
      switch (state.view) {
        case 'login': renderLogin(); break;
        case 'chapters': renderChapters(); break;
        case 'hub': renderHub(); break;
        case 'learn': renderLearn(); break;
        case 'practice': renderPractice(); break;
        case 'practice_summary': renderPracticeSummary(); break;
        case 'exam': renderExam(); break;
        case 'exam_result': renderExamResult(); break;
        default: renderLogin();
      }
      renderModal();
    }

    restoreSession();
    render();
    initFirebase();
