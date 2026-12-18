
const search = document.querySelector("#recipe-search");
const category = document.querySelector("#recipe-category");
const cards = document.querySelectorAll(".recipe-card");
const noResults = document.querySelector("#no-results");

function filterRecipes() {

    const searchText = search.value.toLowerCase().trim();
    const selectedCategory = category.value;

    let visibleCount = 0;

    cards.forEach(card => {

        const text = card.textContent.toLowerCase();

        const matchesSearch = text.includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            card.dataset.category === selectedCategory;

        const visible = matchesSearch && matchesCategory;

        card.hidden = !visible;

        if (visible) {
            visibleCount++;
        }

    });

    noResults.hidden = visibleCount !== 0;

}

search.addEventListener("input", filterRecipes);
category.addEventListener("change", filterRecipes);
