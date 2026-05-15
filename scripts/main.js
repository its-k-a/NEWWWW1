console.log("JS is running");

const SUPABASE_URL = "https://biizkgqizyltjbbljogk.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpaXprZ3FpenlsdGpiYmxqb2drIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzYwODUyNDIsImV4cCI6MjA5MTY2MTI0Mn0.BUpKvBkts-l1qNJF04K0SRY4_BzJZJsVD3db2SReTKc";
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const fruitList = document.getElementById("fruit-list");
const fruitForm = document.getElementById("fruit-form");
let editingId = null;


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

async function deleteFruit(id) {
    console.log("Deleting fruit:", id);

    try {
        const { error } = await db
            .from("fruits")
            .delete()
            .eq("id", id);

        if (error) {
            console.error("Delete error:", error);
            alert("Failed to delete fruit");
            return;
        }

        await loadFruits();
    } catch (err) {
        console.error("Catch delete error:", err);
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

                <button onclick="editFruit('${fruit.id}', '${fruit.name}', '${fruit.power}')">
                    Edit
                </button>

                <button onclick="deleteFruit('${fruit.id}')">
                    Delete
                </button>
            </li>
        `;
    });

    fruitList.innerHTML = html;
}

function editFruit(id, name, power) {
    editingId = id;

    document.getElementById("fruit-name").value = name;
    document.getElementById("fruit-power").value = power;

    document.querySelector("#fruit-form button").textContent = "Update Fruit";
}

async function addFruit(event) {
    event.preventDefault();

    const nameInput = document.getElementById("fruit-name");
    const powerInput = document.getElementById("fruit-power");

    const newFruit = {
        name: nameInput.value.trim(),
        power: powerInput.value.trim()
    };

    if (!newFruit.name || !newFruit.power) {
        alert("Please fill out both fields");
        return;
    }

    try {

        if (editingId) {
            const { data, error } = await db
                .from("fruits")
                .update(newFruit)
                .eq("id", editingId)
                .select();

            if (error) {
                console.error("Update error:", error);
                alert("Error updating fruit");
                return;
            }

            editingId = null;
            document.querySelector("#fruit-form button").textContent = "Add Fruit";

        }
        else {
            const { data, error } = await db
                .from("fruits")
                .insert([newFruit])
                .select();

            if (error) {
                console.error("Insert error:", error);
                alert("Error adding fruit");
                return;
            }
        }

        // clear form
        nameInput.value = "";
        powerInput.value = "";

        await loadFruits();

    } catch (err) {
        console.error("Catch error:", err);
        alert("Something went wrong");
    }
}

if (fruitForm) {
    fruitForm.addEventListener("submit", addFruit);
}

if (fruitList) {
    loadFruits();
}