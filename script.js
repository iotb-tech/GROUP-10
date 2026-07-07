
const input = document.getElementById("hadithInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");

const hadithText = document.getElementById("hadithText");
const reference = document.getElementById("reference");

const copyBtn = document.getElementById("copyBtn");
const saveBtn = document.getElementById("saveBtn");

const savedList = document.getElementById("savedList");
const clearBtn = document.getElementById("clearBtn");

let currentHadith = null;

// ===========================
// Fetch Hadith
// ===========================

async function getHadith() {

    const collection = input.value.trim().toLowerCase();

    if (!collection) {

        hadithText.textContent = "Please enter a collection name.";

        reference.textContent = "";

        return;

    }

    loading.classList.remove("hidden");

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

    }

    catch (error) {

        hadithText.textContent =
            "Invalid collection. Try: bukhari, muslim, abudawud, tirmidhi, ibnmajah, nasai or malik.";

        reference.textContent = "";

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
// Display Saved Hadiths
// ===========================

function renderSavedHadiths() {

    const saved = JSON.parse(

        localStorage.getItem("savedHadiths")

    ) || [];

    savedList.innerHTML = "";

    if (saved.length === 0) {

        savedList.innerHTML = `

        <div class="bg-white/10 rounded-xl p-5 text-center text-gray-300">

            No saved hadiths yet.

        </div>

        `;

        return;

    }

    saved.forEach((item, index) => {

        savedList.innerHTML += `

        <div class="bg-white/10 border border-white/20 rounded-2xl p-6">

            <p class="leading-8">

                ${item.text}

            </p>

            <p class="mt-4 text-emerald-300">

                ${item.reference}

            </p>

            <div class="flex gap-3 mt-5">

                <button

                    onclick="copySaved(${index})"

                    class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"

                >

                    📋 Copy

                </button>

                <button

                    onclick="deleteSaved(${index})"

                    class="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"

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
// Load Saved Hadiths
// ===========================

renderSavedHadiths();