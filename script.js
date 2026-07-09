const input = document.getElementById("hadithInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");

const hadithContainer = document.getElementById("hadithContainer");
const hadithText = document.getElementById("hadithText");
const reference = document.getElementById("reference");

const copyBtn = document.getElementById("copyBtn");
const saveBtn = document.getElementById("saveBtn");

const savedList = document.getElementById("savedList");
const clearBtn = document.getElementById("clearBtn");

const savedBtn = document.getElementById("savedBtn");
const savedCount = document.getElementById("savedCount");
const savedModal = document.getElementById("savedModal");
const closeSavedModal = document.getElementById("closeSavedModal");

const themeToggle = document.getElementById("themeToggle");

const nameModal = document.getElementById("nameModal");
const nameInput = document.getElementById("nameInput");
const nameSubmitBtn = document.getElementById("nameSubmitBtn");
const greeting = document.getElementById("greeting");

let currentHadith = null;

// ===========================
// Theme (Light / Dark Mode)
// ===========================

function initTheme() {

    const savedTheme = localStorage.getItem("theme");

    const prefersDark = window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const isDark = savedTheme
        ? savedTheme === "dark"
        : prefersDark;

    setTheme(isDark);

}

function setTheme(isDark) {

    document.documentElement.classList.toggle("dark", isDark);

    themeToggle.textContent = isDark ? "☀️" : "🌙";

    localStorage.setItem("theme", isDark ? "dark" : "light");

}

themeToggle.addEventListener("click", () => {

    const isDark = !document.documentElement.classList.contains("dark");

    setTheme(isDark);

});

// ===========================
// Name / Greeting
// ===========================

function initGreeting() {

    const savedName = localStorage.getItem("userName");

    if (savedName) {

        showGreeting(savedName);

        closeNameModal();

    } else {

        openNameModal();

    }

}

function openNameModal() {

    nameModal.classList.remove("hidden");

    nameModal.classList.add("flex");

}

function closeNameModal() {

    nameModal.classList.add("hidden");

    nameModal.classList.remove("flex");

}

function showGreeting(name) {

    greeting.textContent = `Assalamu Alaykum, ${name} 👋`;

    greeting.classList.remove("hidden");

}

function submitName() {

    const name = nameInput.value.trim();

    if (!name) {

        nameInput.focus();

        return;

    }

    localStorage.setItem("userName", name);

    showGreeting(name);

    closeNameModal();

}

nameSubmitBtn.addEventListener("click", submitName);

nameInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        submitName();

    }

});

// ===========================
// Fetch Hadith
// ===========================

async function getHadith() {

    const collection = input.value.trim().toLowerCase();

    if (!collection) {

        hadithContainer.classList.add("hidden");

        hadithText.textContent = "";

        reference.textContent = "";

        currentHadith = null;

        return;

    }

    loading.classList.remove("hidden");

    hadithContainer.classList.add("hidden");

    hadithText.textContent = "";

    reference.textContent = "";

    try {

        const response = await fetch(

            `https://www.ummahapi.com/api/hadith/random?collection=${collection}`

        );

        if (!response.ok) {

            throw new Error("Collection not found.");

        }

        const result = await response.json();

        if (!result.success || !result.data) {

            throw new Error("No hadith found.");

        }

        const hadith = result.data;

        currentHadith = {

            text: hadith.english,

            reference: `${hadith.collection_name} • Hadith ${hadith.hadithnumber}`

        };

        hadithText.textContent = currentHadith.text;

        reference.textContent = currentHadith.reference;

        hadithContainer.classList.remove("hidden");

    }

    catch (error) {

        currentHadith = null;

        hadithText.textContent =
            "Invalid collection. Try: bukhari, muslim, abudawud, tirmidhi, ibnmajah, nasai or malik.";

        reference.textContent = "";

        hadithContainer.classList.remove("hidden");

        console.error(error);

    }

    finally {

        loading.classList.add("hidden");

    }

}

// ===========================
// Search
// ===========================

searchBtn.addEventListener("click", getHadith);

input.addEventListener("keydown", function (e) {

    if (e.key === "Enter") {

        getHadith();

    }

});

// Clear displayed hadith when the input is cleared

input.addEventListener("input", function () {

    if (input.value.trim() === "") {

        hadithContainer.classList.add("hidden");

        hadithText.textContent = "";

        reference.textContent = "";

        currentHadith = null;

    }

});

// ===========================
// Copy Current Hadith
// ===========================

copyBtn.addEventListener("click", async () => {

    if (!currentHadith) return;

    await navigator.clipboard.writeText(

        `${currentHadith.text}\n\n${currentHadith.reference}`

    );

    copyBtn.textContent = "Copied!";

    setTimeout(() => {

        copyBtn.textContent = "📋 Copy";

    }, 2000);

});

// ===========================
// Save Hadith
// ===========================

saveBtn.addEventListener("click", () => {

    if (!currentHadith) return;

    let saved = JSON.parse(localStorage.getItem("savedHadiths")) || [];

    const exists = saved.some(item =>

        item.reference === currentHadith.reference

    );

    if (exists) {

        alert("This hadith is already saved.");

        return;

    }

    saved.unshift(currentHadith);

    localStorage.setItem(

        "savedHadiths",

        JSON.stringify(saved)

    );

    renderSavedHadiths();

});

// ===========================
// Saved Hadiths Modal
// ===========================

function openSavedModal() {

    savedModal.classList.remove("hidden");

    savedModal.classList.add("flex");

}

function closeSavedModalFn() {

    savedModal.classList.add("hidden");

    savedModal.classList.remove("flex");

}

savedBtn.addEventListener("click", openSavedModal);

closeSavedModal.addEventListener("click", closeSavedModalFn);

savedModal.addEventListener("click", (e) => {

    if (e.target === savedModal) {

        closeSavedModalFn();

    }

});

// ===========================
// Display Saved Hadiths
// ===========================

function renderSavedHadiths() {

    const saved = JSON.parse(

        localStorage.getItem("savedHadiths")

    ) || [];

    // Update the heart badge count

    if (saved.length > 0) {

        savedCount.textContent = saved.length;

        savedCount.classList.remove("hidden");

    } else {

        savedCount.classList.add("hidden");

    }

    savedList.innerHTML = "";

    if (saved.length === 0) {

        savedList.innerHTML = `

        <div class="bg-emerald-50 dark:bg-white/10 rounded-xl p-5 text-center text-gray-500 dark:text-gray-300">

            No saved hadiths yet.

        </div>

        `;

        return;

    }

    saved.forEach((item, index) => {

        savedList.innerHTML += `

        <div class="bg-emerald-50 dark:bg-white/10 border border-emerald-900/10 dark:border-white/20 rounded-2xl p-6">

            <p class="leading-8">

                ${item.text}

            </p>

            <p class="mt-4 text-emerald-700 dark:text-emerald-300">

                ${item.reference}

            </p>

            <div class="flex gap-3 mt-5">

                <button

                    onclick="copySaved(${index})"

                    class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"

                >

                    📋 Copy

                </button>

                <button

                    onclick="deleteSaved(${index})"

                    class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"

                >

                    🗑 Delete

                </button>

            </div>

        </div>

        `;

    });

}

// ===========================
// Delete One
// ===========================

function deleteSaved(index) {

    let saved = JSON.parse(

        localStorage.getItem("savedHadiths")

    ) || [];

    saved.splice(index, 1);

    localStorage.setItem(

        "savedHadiths",

        JSON.stringify(saved)

    );

    renderSavedHadiths();

}

// ===========================
// Copy Saved
// ===========================

function copySaved(index) {

    const saved = JSON.parse(

        localStorage.getItem("savedHadiths")

    ) || [];

    navigator.clipboard.writeText(

        `${saved[index].text}\n\n${saved[index].reference}`

    );

    alert("Hadith copied!");

}

// ===========================
// Clear All
// ===========================

clearBtn.addEventListener("click", () => {

    if (!confirm("Delete all saved hadiths?")) return;

    localStorage.removeItem("savedHadiths");

    renderSavedHadiths();

});

// ===========================
// Init
// ===========================

initTheme();

initGreeting();

renderSavedHadiths();