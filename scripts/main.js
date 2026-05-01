console.log("JS is running");

const SUPABASE_URL = "https://biizkgqizyltjbbljogk.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpaXprZ3FpenlsdGpiYmxqb2drIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODUyNDIsImV4cCI6MjA5MTY2MTI0Mn0.BUpKvBkts-l1qNJF04K0SRY4_BzJZJsVD3db2SReTKc";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const fruitList = document.getElementById("fruit-list");
const fruitForm = document.getElementById("fruit-form");


async function loadFruits() {
    console.log("Loading fruits...");

    fruitList.innerHTML = "<p>Loading...</p>";

    try {
        const { data, error } = await db.from("fruits").select("*");

        console.log("Data from DB:", data);

        if (error) {
            console.error("Select error:", error);
            fruitList.innerHTML = "<p>Error loading data</p>";
            return;
        }

        renderFruits(data);

    } catch (err) {
        console.error("Catch error:", err);
        fruitList.innerHTML = "<p>Something went wrong</p>";
    }
}

function renderFruits(fruits) {
    if (!fruits || fruits.length === 0) {
        fruitList.innerHTML = "<p>No fruits found</p>";
        return;
    }

    let html = "";

    fruits.forEach(fruit => {
        html += `
            <li>
                <strong>${fruit.name}</strong> - ${fruit.power}
            </li>
        `;
    });

    fruitList.innerHTML = html;
}

async function addFruit(event) {
    event.preventDefault();

    const nameInput = document.getElementById("fruit-name");
    const powerInput = document.getElementById("fruit-power");

    const newFruit = {
        name: nameInput.value.trim(),
        power: powerInput.value.trim()
    };

    console.log("Adding fruit:", newFruit);

    // ✅ basic validation (uses conditionals = rubric)
    if (!newFruit.name || !newFruit.power) {
        alert("Please fill out both fields");
        return;
    }

    try {
        const { data, error } = await db
            .from("fruits")
            .insert([newFruit])
            .select(); // 🔥 THIS IS IMPORTANT

        if (error) {
            console.error("Insert error:", error);
            alert("Error adding fruit");
            return;
        }

        console.log("Inserted:", data);

        // Clear form
        nameInput.value = "";
        powerInput.value = "";

        // 🔥 Force reload AFTER insert finishes
        await loadFruits();

    } catch (err) {
        console.error("Catch insert error:", err);
        alert("Something went wrong");
    }
}

if (fruitForm) {
    fruitForm.addEventListener("submit", addFruit);
}

if (fruitList) {
    loadFruits();
}