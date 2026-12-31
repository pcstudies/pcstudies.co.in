// ==========================================================================
// PCSTUDIES - MOCK TESTS, STUDENT AUTH & SUBSCRIPTION ENGINE
// ==========================================================================

const PCSTUDIES_SUBSCRIPTION_CONFIG = {
    planName: "PCStudies Contest Pass (1 Month)",
    regularPriceINR: 99,
    offerPriceINR: 29,
    durationDays: 30,
    // Set your live Razorpay Payment Link URL (e.g., https://rzp.io/l/your-link) when ready:
    razorpayPaymentLink: "",
    // Optional: Add your UPI ID (e.g., yourname@upi) for manual UPI payment + verification:
    upiId: "prashanth224@ybl",
    upiPayeeName: "PCStudies"
};

const PCStudiesAuth = (function () {
    const ACCOUNTS_KEY = "pcstudies_student_accounts";
    const SESSION_KEY = "pcstudies_current_student";
    const SUBS_KEY = "pcstudies_student_subscriptions";
    const SCORES_KEY = "pcstudies_mocktest_history";

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function getCurrentUser() {
        return readJson(SESSION_KEY, null);
    }

    function register(name, email, password) {
        const cleanEmail = email.trim().toLowerCase();
        if (!name.trim() || !cleanEmail || password.length < 6) {
            throw new Error("Please enter your name, valid email, and password (min 6 characters).");
        }
        const accounts = readJson(ACCOUNTS_KEY, {});
        if (accounts[cleanEmail]) {
            throw new Error("An account with this email already exists. Please sign in.");
        }
        accounts[cleanEmail] = {
            name: name.trim(),
            email: cleanEmail,
            password: password,
            createdAt: new Date().toISOString()
        };
        writeJson(ACCOUNTS_KEY, accounts);
        const session = { name: accounts[cleanEmail].name, email: cleanEmail };
        writeJson(SESSION_KEY, session);
        return session;
    }

    function login(email, password) {
        const cleanEmail = email.trim().toLowerCase();
        const accounts = readJson(ACCOUNTS_KEY, {});
        const user = accounts[cleanEmail];
        if (!user || user.password !== password) {
            throw new Error("Invalid email or password.");
        }
        const session = { name: user.name, email: cleanEmail };
        writeJson(SESSION_KEY, session);
        return session;
    }

    function setSessionFromExternalAuth(email, name) {
        const cleanEmail = email.trim().toLowerCase();
        const session = { name: name || cleanEmail.split("@")[0], email: cleanEmail };
        writeJson(SESSION_KEY, session);
        return session;
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
    }

    function getSubscription(email) {
        if (!email) return null;
        const subs = readJson(SUBS_KEY, {});
        const sub = subs[email.toLowerCase()];
        if (!sub) return null;
        const notExpired = new Date(sub.expiresAt).getTime() > Date.now();
        const isVerified = sub.status === "active" && sub.paymentVerified === true && Boolean(sub.paymentRef);
        return { ...sub, active: notExpired && isVerified };
    }

    function submitPendingPayment(email, paymentRef, method) {
        if (!email) {
            throw new Error("Login is required before submitting payment details.");
        }
        const cleanRef = String(paymentRef || "").trim();
        if (cleanRef.length < 6) {
            throw new Error("Please enter a valid Payment ID / UTR reference (minimum 6 characters).");
        }
        const subs = readJson(SUBS_KEY, {});
        const now = new Date();
        const record = {
            plan: PCSTUDIES_SUBSCRIPTION_CONFIG.planName,
            regularPriceINR: PCSTUDIES_SUBSCRIPTION_CONFIG.regularPriceINR,
            paidINR: PCSTUDIES_SUBSCRIPTION_CONFIG.offerPriceINR,
            status: "pending_verification",
            paymentVerified: false,
            paymentMethod: method || "online",
            paymentRef: cleanRef,
            submittedAt: now.toISOString(),
            expiresAt: now.toISOString()
        };
        subs[email.toLowerCase()] = record;
        writeJson(SUBS_KEY, subs);
        return { ...record, active: false };
    }

    function clearUnverifiedSubscriptions() {
        const subs = readJson(SUBS_KEY, {});
        let changed = false;
        Object.keys(subs).forEach(function (emailKey) {
            const sub = subs[emailKey];
            if (sub && sub.status !== "pending_verification" && sub.paymentVerified !== true) {
                delete subs[emailKey];
                changed = true;
            }
        });
        if (changed) writeJson(SUBS_KEY, subs);
    }

    // Immediately remove any legacy free-activated records missing verified payment proof
    clearUnverifiedSubscriptions();

    function saveScore(entry) {
        const list = readJson(SCORES_KEY, []);
        list.unshift(entry);
        writeJson(SCORES_KEY, list.slice(0, 30));
    }

    function getScores(email) {
        const list = readJson(SCORES_KEY, []);
        if (!email) return [];
        return list.filter(function (s) { return s.email === email.toLowerCase(); });
    }

    return {
        getCurrentUser: getCurrentUser,
        register: register,
        login: login,
        setSessionFromExternalAuth: setSessionFromExternalAuth,
        logout: logout,
        getSubscription: getSubscription,
        submitPendingPayment: submitPendingPayment,
        saveScore: saveScore,
        getScores: getScores
    };
})();

window.PCStudiesAuth = PCStudiesAuth;

// ==========================================================================
// Mock Tests Catalog & Interactive Runner (mocktests.html)
// ==========================================================================
(function initMockTestsPage() {
    const catalogGrid = document.getElementById("mockTestsGrid");
    if (!catalogGrid) return;

    const statusText = document.getElementById("accountStatusText");
    const statusActions = document.getElementById("accountStatusActions");
    const examTabsContainer = document.getElementById("examFilterTabs");
    const searchInput = document.getElementById("mockTestSearch");
    const catalogSection = document.getElementById("mockCatalogSection");
    const runnerSection = document.getElementById("quizRunnerSection");

    let catalogData = null;
    let activeExam = "All";
    let activeTimerId = null;

    function renderAccountStatusBar() {
        const user = PCStudiesAuth.getCurrentUser();
        if (!statusText || !statusActions) return;
        statusActions.innerHTML = "";

        if (!user) {
            statusText.innerHTML =
                "<strong>Free Practice (20 MCQs)</strong> is open to everyone. Log in to subscribe (Offer <strong>₹29/mo</strong>, reg. ₹99) and join <strong>30-MCQ Contests</strong>.";
            const loginBtn = document.createElement("a");
            loginBtn.href = "student-login.html?next=mocktests.html";
            loginBtn.className = "download-btn";
            loginBtn.textContent = "Student Login";

            const subBtn = document.createElement("a");
            subBtn.href = "subscription.html";
            subBtn.className = "contest-btn";
            subBtn.textContent = "₹29 Offer Plan";

            statusActions.append(loginBtn, subBtn);
            return;
        }

        const sub = PCStudiesAuth.getSubscription(user.email);
        if (sub && sub.active) {
            const expDate = new Date(sub.expiresAt).toLocaleDateString("en-IN");
            statusText.innerHTML =
                "Signed in as <strong>" +
                escapeHtml(user.name) +
                "</strong> • <span style=\"color:#15803d;font-weight:700;\">Contest Pass Active</span> (Valid till " +
                expDate +
                ")";
        } else if (sub && sub.status === "pending_verification") {
            statusText.innerHTML =
                "Signed in as <strong>" +
                escapeHtml(user.name) +
                "</strong> • <span style=\"color:#b45309;font-weight:700;\">Payment Pending Verification</span> (Ref: " +
                escapeHtml(sub.paymentRef || "") +
                ")";
            const viewSubBtn = document.createElement("a");
            viewSubBtn.href = "subscription.html";
            viewSubBtn.className = "contest-btn";
            viewSubBtn.textContent = "Payment Status";
            statusActions.appendChild(viewSubBtn);
        } else {
            statusText.innerHTML =
                "Signed in as <strong>" +
                escapeHtml(user.name) +
                "</strong> • No active contest pass (<a href=\"subscription.html\">Pay ₹29/month to unlock 30-MCQ Contests</a>)";
            const upgradeBtn = document.createElement("a");
            upgradeBtn.href = "subscription.html";
            upgradeBtn.className = "contest-btn";
            upgradeBtn.textContent = "Pay ₹29/mo";
            statusActions.appendChild(upgradeBtn);
        }

        const logoutBtn = document.createElement("button");
        logoutBtn.type = "button";
        logoutBtn.className = "view-pdf-btn";
        logoutBtn.style.cursor = "pointer";
        logoutBtn.textContent = "Logout";
        logoutBtn.addEventListener("click", function () {
            PCStudiesAuth.logout();
            renderAccountStatusBar();
        });
        statusActions.appendChild(logoutBtn);
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function renderCatalog() {
        if (!catalogData) return;
        const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

        const filtered = catalogData.subjects.filter(function (subj) {
            const examOk = activeExam === "All" || subj.exams.includes(activeExam);
            const searchOk =
                !query ||
                subj.subject.toLowerCase().includes(query) ||
                subj.exams.join(" ").toLowerCase().includes(query);
            return examOk && searchOk;
        });

        catalogGrid.innerHTML = "";
        if (!filtered.length) {
            catalogGrid.innerHTML = "<p class=\"no-materials\">No mock tests match your search.</p>";
            return;
        }

        filtered.forEach(function (subj) {
            const card = document.createElement("div");
            card.className = "mock-card";

            const badges = document.createElement("div");
            badges.className = "exam-badges";
            subj.exams.forEach(function (ex) {
                const tag = document.createElement("span");
                tag.className = "exam-tag";
                tag.textContent = ex;
                badges.appendChild(tag);
            });

            const title = document.createElement("h3");
            title.textContent = subj.subject;

            const info = document.createElement("div");
            info.className = "mock-split-info";
            info.innerHTML =
                "<strong>Free Test:</strong> " +
                subj.freeCount +
                " MCQs (" +
                subj.freeMinutes +
                "m) • No Subscription<br>" +
                "<strong>Pro Contest:</strong> " +
                subj.contestCount +
                " MCQs (" +
                subj.contestMinutes +
                "m) • ₹29/mo Offer";

            const actions = document.createElement("div");
            actions.className = "material-actions";

            const freeBtn = document.createElement("button");
            freeBtn.type = "button";
            freeBtn.className = "download-btn";
            freeBtn.style.border = "none";
            freeBtn.style.cursor = "pointer";
            freeBtn.textContent = "Free Test (" + subj.freeCount + " MCQs)";
            freeBtn.addEventListener("click", function () {
                launchTest(subj, "free");
            });

            const contestBtn = document.createElement("button");
            contestBtn.type = "button";
            contestBtn.className = "contest-btn";
            contestBtn.textContent = "30-MCQ Contest 🔒";
            contestBtn.addEventListener("click", function () {
                handleContestAccess(subj);
            });

            actions.append(freeBtn, contestBtn);
            card.append(badges, title, info, actions);
            catalogGrid.appendChild(card);
        });
    }

    function handleContestAccess(subj) {
        const user = PCStudiesAuth.getCurrentUser();
        if (!user) {
            alert("Login required: Every student must sign in before paying for the 30-MCQ Contest Pass.");
            window.location.href = "student-login.html?next=subscription.html";
            return;
        }
        const sub = PCStudiesAuth.getSubscription(user.email);
        if (!sub || !sub.active) {
            const msg = sub && sub.status === "pending_verification"
                ? "Your payment (Ref: " + sub.paymentRef + ") is awaiting verification.\n\nThe 30-MCQ Contest will unlock only after your ₹29 payment is verified."
                : "Payment required for the 30-MCQ Contest!\n\nRegular Price: ₹99/month\nLimited Offer Price: ₹29 for 1 month.\n\nComplete payment on the Subscription page to unlock.";
            alert(msg);
            window.location.href = "subscription.html";
            return;
        }
        launchTest(subj, "contest");
    }

    async function launchTest(subj, mode) {
        if (mode === "contest") {
            const user = PCStudiesAuth.getCurrentUser();
            const sub = user ? PCStudiesAuth.getSubscription(user.email) : null;
            if (!user || !sub || !sub.active || sub.paymentVerified !== true) {
                alert("Payment verification required before opening the 30-MCQ Contest.");
                window.location.href = "subscription.html";
                return;
            }
        }
        try {
            const resp = await fetch(subj.dataUrl, { cache: "no-store" });
            if (!resp.ok) throw new Error("Could not load questions.");
            const bank = await resp.json();

            const questions = mode === "contest" ? bank.contestQuestions : bank.freeQuestions;
            const durationMins = mode === "contest" ? subj.contestMinutes : subj.freeMinutes;
            if (!questions || !questions.length) {
                alert("Questions are being updated for this test.");
                return;
            }
            startQuizUI(subj, mode, questions, durationMins);
        } catch (err) {
            alert(
                "Unable to load mock test data (" +
                    err.message +
                    "). If viewing locally, serve over HTTP (e.g. Live Server) or open on pcstudies.co.in."
            );
        }
    }

    function startQuizUI(subj, mode, questions, durationMins) {
        if (activeTimerId) clearInterval(activeTimerId);

        catalogSection.hidden = true;
        runnerSection.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });

        let currentIdx = 0;
        const answers = new Array(questions.length).fill(null);
        let secondsLeft = durationMins * 60;

        runnerSection.innerHTML = "";
        const shell = document.createElement("div");
        shell.className = "quiz-shell";

        const topbar = document.createElement("div");
        topbar.className = "quiz-topbar";
        const heading = document.createElement("div");
        heading.innerHTML =
            "<span class=\"badge badge-competitive\">" +
            (mode === "contest" ? "30-MCQ PRO CONTEST" : "FREE 20-MCQ TEST") +
            "</span><h2 style=\"text-align:left;margin-top:6px;\">" +
            escapeHtml(subj.subject) +
            "</h2>";

        const timerEl = document.createElement("div");
        timerEl.className = "quiz-timer";

        const exitBtn = document.createElement("button");
        exitBtn.type = "button";
        exitBtn.className = "view-pdf-btn";
        exitBtn.style.cursor = "pointer";
        exitBtn.textContent = "← All Mock Tests";
        exitBtn.addEventListener("click", function () {
            if (activeTimerId) clearInterval(activeTimerId);
            runnerSection.hidden = true;
            catalogSection.hidden = false;
        });

        topbar.append(heading, timerEl, exitBtn);

        const palette = document.createElement("div");
        palette.className = "quiz-palette";

        const questionBox = document.createElement("div");
        const navBox = document.createElement("div");
        navBox.className = "quiz-nav";

        shell.append(topbar, palette, questionBox, navBox);
        runnerSection.appendChild(shell);

        function updateTimerDisplay() {
            const mins = Math.floor(secondsLeft / 60);
            const secs = secondsLeft % 60;
            timerEl.textContent =
                String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
        }

        updateTimerDisplay();
        activeTimerId = setInterval(function () {
            secondsLeft--;
            updateTimerDisplay();
            if (secondsLeft <= 0) {
                clearInterval(activeTimerId);
                submitTest();
            }
        }, 1000);

        function renderQuestion() {
            palette.innerHTML = "";
            questions.forEach(function (_, idx) {
                const pBtn = document.createElement("button");
                pBtn.type = "button";
                pBtn.className = "palette-btn";
                if (idx === currentIdx) pBtn.classList.add("is-current");
                if (answers[idx] !== null) pBtn.classList.add("is-answered");
                pBtn.textContent = String(idx + 1);
                pBtn.addEventListener("click", function () {
                    currentIdx = idx;
                    renderQuestion();
                });
                palette.appendChild(pBtn);
            });

            const item = questions[currentIdx];
            questionBox.innerHTML = "";
            const qTitle = document.createElement("div");
            qTitle.className = "quiz-question";
            qTitle.textContent = "Q" + (currentIdx + 1) + ". " + item.q;

            const optWrap = document.createElement("div");
            optWrap.className = "quiz-options";
            item.options.forEach(function (optText, optIdx) {
                const optBtn = document.createElement("button");
                optBtn.type = "button";
                optBtn.className = "quiz-option";
                if (answers[currentIdx] === optIdx) optBtn.classList.add("selected");
                optBtn.textContent = String.fromCharCode(65 + optIdx) + ". " + optText;
                optBtn.addEventListener("click", function () {
                    answers[currentIdx] = optIdx;
                    renderQuestion();
                });
                optWrap.appendChild(optBtn);
            });

            questionBox.append(qTitle, optWrap);

            navBox.innerHTML = "";
            const prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "view-pdf-btn";
            prevBtn.style.cursor = "pointer";
            prevBtn.textContent = "← Previous";
            prevBtn.disabled = currentIdx === 0;
            prevBtn.addEventListener("click", function () {
                if (currentIdx > 0) {
                    currentIdx--;
                    renderQuestion();
                }
            });

            const rightGroup = document.createElement("div");
            rightGroup.style.display = "flex";
            rightGroup.style.gap = "10px";

            if (currentIdx < questions.length - 1) {
                const nextBtn = document.createElement("button");
                nextBtn.type = "button";
                nextBtn.className = "download-btn";
                nextBtn.style.border = "none";
                nextBtn.style.cursor = "pointer";
                nextBtn.textContent = "Save & Next →";
                nextBtn.addEventListener("click", function () {
                    currentIdx++;
                    renderQuestion();
                });
                rightGroup.appendChild(nextBtn);
            }

            const submitBtn = document.createElement("button");
            submitBtn.type = "button";
            submitBtn.className = "contest-btn";
            submitBtn.textContent = "Submit Test";
            submitBtn.addEventListener("click", submitTest);
            rightGroup.appendChild(submitBtn);

            navBox.append(prevBtn, rightGroup);
        }

        function submitTest() {
            if (activeTimerId) clearInterval(activeTimerId);
            let correct = 0;
            let attempted = 0;

            questions.forEach(function (q, idx) {
                if (answers[idx] !== null) {
                    attempted++;
                    if (answers[idx] === q.answer) correct++;
                }
            });

            const pct = Math.round((correct / questions.length) * 100);
            const user = PCStudiesAuth.getCurrentUser();
            if (user) {
                PCStudiesAuth.saveScore({
                    email: user.email,
                    subject: subj.subject,
                    mode: mode,
                    score: correct,
                    total: questions.length,
                    percent: pct,
                    date: new Date().toISOString().slice(0, 10)
                });
            }

            palette.innerHTML = "";
            navBox.innerHTML = "";
            questionBox.innerHTML =
                "<h3>Result Summary: " +
                correct +
                " / " +
                questions.length +
                " (" +
                pct +
                "%)</h3>" +
                "<p style=\"margin:8px 0 18px;color:#475569;\">Attempted: " +
                attempted +
                " • <span class=\"ans-correct\">Correct: " +
                correct +
                "</span> • <span class=\"ans-wrong\">Incorrect/Skipped: " +
                (questions.length - correct) +
                "</span></p>";

            questions.forEach(function (q, idx) {
                const isAttempted = answers[idx] !== null;
                const isRight = isAttempted && answers[idx] === q.answer;
                const card = document.createElement("div");
                card.className = "review-card " + (isRight ? "is-correct" : "is-wrong");
                const userAns = isAttempted ? q.options[answers[idx]] : "Not Attempted";
                const userAnsClass = isRight ? "ans-correct" : "ans-wrong";
                const badgeText = isRight ? "✓ Correct" : (isAttempted ? "✗ Wrong" : "✗ Not Attempted");
                const corrAns = q.options[q.answer];
                card.innerHTML =
                    "<div class=\"review-header\">" +
                    "<p><strong>Q" +
                    (idx + 1) +
                    ". " +
                    escapeHtml(q.q) +
                    "</strong></p>" +
                    "<span class=\"review-badge " + userAnsClass + "\">" + badgeText + "</span>" +
                    "</div>" +
                    "<p style=\"margin:8px 0;\">Your Answer: <strong class=\"" +
                    userAnsClass +
                    "\">" +
                    escapeHtml(userAns) +
                    "</strong> | Correct Answer: <strong class=\"ans-correct\">" +
                    escapeHtml(corrAns) +
                    "</strong></p>" +
                    "<p style=\"font-size:14px;color:#475569;\"><em>Explanation:</em> " +
                    escapeHtml(q.explanation) +
                    "</p>";
                questionBox.appendChild(card);
            });
        }

        renderQuestion();
    }

    // Load catalog
    fetch("data/mocktests.json", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            catalogData = data;
            if (examTabsContainer) {
                const exams = ["All"].concat(data.exams || []);
                examTabsContainer.innerHTML = "";
                exams.forEach(function (ex) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "exam-tab" + (ex === "All" ? " active" : "");
                    btn.textContent = ex === "All" ? "All Competitive Exams" : ex;
                    btn.addEventListener("click", function () {
                        activeExam = ex;
                        examTabsContainer.querySelectorAll(".exam-tab").forEach(function (t) {
                            t.classList.remove("active");
                        });
                        btn.classList.add("active");
                        renderCatalog();
                    });
                    examTabsContainer.appendChild(btn);
                });
            }
            renderAccountStatusBar();
            renderCatalog();
        })
        .catch(function () {
            catalogGrid.innerHTML =
                "<p class=\"no-materials\">Open this page via your website (https://pcstudies.co.in/mocktests.html) or a local HTTP server to load mock tests.</p>";
        });

    if (searchInput) {
        searchInput.addEventListener("input", renderCatalog);
    }
})();
