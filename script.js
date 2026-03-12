// ─── Constants ───────────────────────────────────────────────────────────────

const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

const BAKING_KEYWORDS = [
  'cake', 'cookie', 'muffin', 'brownie', 'pie', 'cupcake',
  'tart', 'biscuit', 'bread', 'pudding', 'pastry', 'scone', 'waffle'
];

// ─── DOM ─────────────────────────────────────────────────────────────────────

const searchInput    = document.getElementById('search-input');
const searchBtn      = document.getElementById('search-btn');
const randomBtn      = document.getElementById('random-btn');
const recipesContainer = document.getElementById('recipes-container');
const filterBtns     = document.querySelectorAll('.filter-btn');
const statusMessage  = document.getElementById('status-message');
const modalOverlay   = document.getElementById('modal-overlay');
const modalContent   = document.getElementById('modal-content');
const modalClose     = document.getElementById('modal-close');

// ─── State ────────────────────────────────────────────────────────────────────

let isLoading = false;

// ─── API ──────────────────────────────────────────────────────────────────────

async function fetchBySearch(query) {
  const res = await fetch(`${API_BASE}/search.php?s=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
  const data = await res.json();
  return data.meals || [];
}

async function fetchByCategory(category) {
  const res = await fetch(`${API_BASE}/filter.php?c=${encodeURIComponent(category)}`);
  if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
  const data = await res.json();
  if (!data.meals) return [];
  const detailed = await Promise.all(
    data.meals.slice(0, 20).map(m => fetchMealById(m.idMeal))
  );
  return detailed.filter(Boolean);
}

async function fetchMealById(id) {
  const res = await fetch(`${API_BASE}/lookup.php?i=${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const data = await res.json();
  return data.meals?.[0] || null;
}

async function fetchRandom() {
  const res = await fetch(`${API_BASE}/random.php`);
  if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
  const data = await res.json();
  return data.meals?.[0] || null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function filterBaking(meals) {
  return meals.filter(meal =>
    BAKING_KEYWORDS.some(kw => meal.strMeal.toLowerCase().includes(kw))
  );
}

function extractIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure    = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push({ ingredient: ingredient.trim(), measure: measure?.trim() || '' });
    }
  }
  return ingredients;
}

// ─── Render ───────────────────────────────────────────────────────────────────

function renderRecipes(meals) {
  recipesContainer.innerHTML = '';

  if (!meals.length) {
    setStatus('No baking recipes found. Try a different search! 🍰');
    return;
  }

  setStatus('');

  meals.forEach((meal, index) => {
    const card = document.createElement('article');
    card.className = 'recipe-card';
    card.style.animationDelay = `${index * 60}ms`;
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `View recipe for ${meal.strMeal}`);

    const linkHref = meal.strSource || meal.strYoutube || '#';
    const hasLink  = linkHref !== '#';

    card.innerHTML = `
      <div class="card-img-wrapper">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
        <div class="card-img-overlay">
          <span class="view-label">View Recipe</span>
        </div>
      </div>
      <div class="card-body">
        <span class="card-category">${meal.strCategory || 'Baked Good'}</span>
        <h3 class="card-title">${meal.strMeal}</h3>
        <div class="card-footer">
          <span class="card-origin">${meal.strArea || 'World'}</span>
          ${hasLink ? `<a class="card-link" href="${linkHref}" target="_blank" rel="noopener" onclick="event.stopPropagation()">↗ Source</a>` : ''}
        </div>
      </div>
    `;

    card.addEventListener('click', () => openModal(meal));
    card.addEventListener('keydown', e => { if (e.key === 'Enter') openModal(meal); });
    recipesContainer.appendChild(card);
  });
}

function openModal(meal) {
  const ingredients = extractIngredients(meal);
  const linkHref    = meal.strSource || meal.strYoutube;

  modalContent.innerHTML = `
    <div class="modal-hero">
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <div class="modal-hero-info">
        <span class="card-category">${meal.strCategory || 'Baked Good'}</span>
        <h2>${meal.strMeal}</h2>
        <span class="card-origin">${meal.strArea || 'World'} cuisine</span>
        ${linkHref ? `<a class="modal-source-btn" href="${linkHref}" target="_blank" rel="noopener">Full Recipe ↗</a>` : ''}
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-section">
        <h4>Ingredients</h4>
        <ul class="ingredients-list">
          ${ingredients.map(i => `<li><span class="measure">${i.measure}</span>${i.ingredient}</li>`).join('')}
        </ul>
      </div>
      ${meal.strInstructions ? `
      <div class="modal-section">
        <h4>Instructions</h4>
        <p class="instructions">${meal.strInstructions.slice(0, 600)}${meal.strInstructions.length > 600 ? '...' : ''}</p>
      </div>` : ''}
    </div>
  `;

  modalOverlay.setAttribute('aria-hidden', 'false');
  modalOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('active');
  modalOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ─── State Helpers ────────────────────────────────────────────────────────────

function setStatus(msg) { statusMessage.textContent = msg; }

function setLoading(state) {
  isLoading = state;
  searchBtn.disabled = state;
  randomBtn.disabled = state;
  if (state) {
    setStatus('Finding recipes...');
    recipesContainer.innerHTML = `
      <div class="skeleton-grid">
        ${Array(6).fill(`
          <div class="skeleton-card">
            <div class="skeleton-img"></div>
            <div class="skeleton-text"></div>
            <div class="skeleton-text short"></div>
          </div>`).join('')}
      </div>`;
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────

async function searchRecipes(query) {
  if (isLoading) return;
  setLoading(true);
  try {
    const meals    = await fetchBySearch(query || 'cake');
    const filtered = filterBaking(meals);
    renderRecipes(filtered);
  } catch (err) {
    console.error('Search failed:', err);
    setStatus('Something went wrong. Please try again 🍰');
    recipesContainer.innerHTML = '';
  } finally {
    setLoading(false);
  }
}

async function filterByCategory(category) {
  if (isLoading) return;
  setLoading(true);
  try {
    let meals;
    if (category === 'All') {
      meals = filterBaking(await fetchBySearch('cake'));
    } else if (category === 'Dessert') {
      meals = filterBaking(await fetchByCategory('Dessert'));
    } else {
      meals = filterBaking(await fetchBySearch(category));
    }
    renderRecipes(meals);
  } catch (err) {
    console.error('Filter failed:', err);
    setStatus('Something went wrong. Please try again 🍰');
    recipesContainer.innerHTML = '';
  } finally {
    setLoading(false);
  }
}

async function surpriseMe() {
  if (isLoading) return;
  setLoading(true);
  setStatus('Finding something delicious for you... 🎲');
  try {
    const meal = await fetchRandom();
    if (meal) {
      setLoading(false);
      openModal(meal);
    } else {
      setStatus('Could not fetch a random recipe. Try again!');
    }
  } catch (err) {
    console.error('Random fetch failed:', err);
    setStatus('Something went wrong. Try again! 🍰');
  } finally {
    setLoading(false);
  }
}

// ─── Events ───────────────────────────────────────────────────────────────────

searchBtn.addEventListener('click', () => searchRecipes(searchInput.value.trim()));
searchInput.addEventListener('keydown', e => { if (e.key === 'Enter') searchRecipes(searchInput.value.trim()); });
randomBtn.addEventListener('click', surpriseMe);

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterByCategory(btn.dataset.category);
  });
});

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ─── Init ─────────────────────────────────────────────────────────────────────

searchRecipes('cake');
