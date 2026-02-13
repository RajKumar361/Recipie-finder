// API Endpoints
const SEARCH_API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
const RANDOM_API_URL = "https://www.themealdb.com/api/json/v1/1/random.php";
const LOOKUP_API_URL = "https://www.themealdb.com/api/json/v1/1/lookup.php?i=";

// DOM Elements
const searchBtn = document.getElementById("search-btn");
const searchInput = document.getElementById("search-input");
const recipeContainer = document.getElementById("recipe-container");
const randomBtn = document.createElement("button"); // Add this to your HTML or create dynamically

// Initialize the app
function init() {
  // Add event listeners
  searchBtn.addEventListener("click", searchRecipes);
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchRecipes();
  });

  // Create random recipe button if not in HTML
  randomBtn.textContent = "Random Recipe";
  randomBtn.id = "random-btn";
  randomBtn.classList.add("random-btn");
  randomBtn.addEventListener("click", getRandomRecipe);
  document.querySelector(".search-container").appendChild(randomBtn);

  // Load some initial recipes
  getRandomRecipe();
}

// Search recipes by name
async function searchRecipes() {
  const query = searchInput.value.trim();

  if (!query) {
    alert("Please enter a search term");
    return;
  }

  showLoading();

  try {
    const response = await fetch(`${SEARCH_API_URL}${query}`);
    const data = await response.json();

    if (data.meals) {
      displayRecipes(data.meals);
    } else {
      recipeContainer.innerHTML = `<div class="no-results">No recipes found for "${query}"</div>`;
    }
  } catch (error) {
    console.error("Error fetching recipes:", error);
    showError();
  }
}

// Get random recipe
async function getRandomRecipe() {
  showLoading();

  try {
    const response = await fetch(RANDOM_API_URL);
    const data = await response.json();

    if (data.meals) {
      displayRecipes(data.meals);
    }
  } catch (error) {
    console.error("Error fetching random recipe:", error);
    showError();
  }
}

// Display recipes in the UI
function displayRecipes(meals) {
  recipeContainer.innerHTML = "";

  meals.forEach((meal) => {
    const recipeCard = document.createElement("div");
    recipeCard.className = "recipe-card";
    recipeCard.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="recipe-img">
            <div class="recipe-info">
                <h3 class="recipe-title">${meal.strMeal}</h3>
                <div class="recipe-details">
                    <span>${meal.strArea} • ${meal.strCategory}</span>
                </div>
                <button class="view-recipe" data-id="${meal.idMeal}">View Recipe</button>
            </div>
        `;
    recipeContainer.appendChild(recipeCard);
  });

  // Add event listeners to view buttons
  document.querySelectorAll(".view-recipe").forEach((btn) => {
    btn.addEventListener("click", () => viewRecipeDetails(btn.dataset.id));
  });
}

// View full recipe details
async function viewRecipeDetails(mealId) {
  showLoading();

  try {
    const response = await fetch(`${LOOKUP_API_URL}${mealId}`);
    const data = await response.json();

    if (data.meals) {
      const meal = data.meals[0];
      showRecipeModal(meal);
    }
  } catch (error) {
    console.error("Error fetching recipe details:", error);
    showError();
  }
}

// Show recipe in modal
function showRecipeModal(meal) {
  // Create modal HTML
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
        <div class="modal-content">
            <span class="close-modal">&times;</span>
            <h2>${meal.strMeal}</h2>
            <div class="modal-body">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <div class="recipe-meta">
                    <p><strong>Category:</strong> ${meal.strCategory}</p>
                    <p><strong>Cuisine:</strong> ${meal.strArea}</p>
                </div>
                <div class="ingredients">
                    <h3>Ingredients</h3>
                    <ul>
                        ${getIngredientsList(meal)}
                    </ul>
                </div>
                <div class="instructions">
                    <h3>Instructions</h3>
                    <p>${meal.strInstructions}</p>
                </div>
            </div>
        </div>
    `;

  document.body.appendChild(modal);

  // Close modal
  modal.querySelector(".close-modal").addEventListener("click", () => {
    modal.remove();
  });

  // Close when clicking outside
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });
}

// Helper: Get ingredients list
function getIngredientsList(meal) {
  let ingredients = "";

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim() !== "") {
      ingredients += `<li>${measure} ${ingredient}</li>`;
    }
  }

  return ingredients;
}

// Show loading state
function showLoading() {
  recipeContainer.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <p>Loading recipes...</p>
        </div>
    `;
}

// Show error state
function showError() {
  recipeContainer.innerHTML = `
        <div class="error">
            <p>Failed to load recipes. Please try again.</p>
            <button class="retry-btn">Retry</button>
        </div>
    `;

  document
    .querySelector(".retry-btn")
    .addEventListener("click", getRandomRecipe);
}

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", init);
