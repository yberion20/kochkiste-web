// Global State
let recipes = [];
let activeRecipe = null;
let activeCategory = null;
let categories = [];
let categoriesMap = {};
let editingCategoryId = null;
let deletingCategoryId = null;
let currentServings = 4;
let currentView = 'dashboard'; // 'dashboard' | 'category' | 'recipe' | 'settings' | 'manual' | 'weekly-planner' | 'add-recipe'
let editModeActiveRecipeId = null;
let weeklyPlan = [];
let cookingActiveStepIndex = 0;
let cookingWakeLock = null;

// DOM Elements
const logoHome = document.getElementById('logo-home');
const themeToggle = document.getElementById('theme-toggle');
const btnSettings = document.getElementById('btn-settings');
const loadingOverlay = document.getElementById('loading-overlay');
const loadingTitle = document.getElementById('loading-title');
const loadingMessage = document.getElementById('loading-message');

// View Sections
const dashboardView = document.getElementById('dashboard-view');
const weeklyPlannerView = document.getElementById('weekly-planner-view');
const pantryView = document.getElementById('pantry-view');
const addRecipeView = document.getElementById('add-recipe-view');
const categoryView = document.getElementById('category-view');
const recipeView = document.getElementById('recipe-view');
const settingsView = document.getElementById('settings-view');

// Navigation Elements
const navBtnDashboard = document.getElementById('nav-btn-dashboard');
const navBtnPlanner = document.getElementById('nav-btn-planner');
const navBtnPantry = document.getElementById('nav-btn-pantry');
const navBtnAdd = document.getElementById('nav-btn-add');
const navBtnSettings = document.getElementById('nav-btn-settings');

// Dashboard Elements
const btnScrapeSubmit = document.getElementById('btn-scrape-submit');
const scrapeUrl = document.getElementById('scrape-url');
const pasteTextInput = document.getElementById('paste-text-input');
const pasteSourceInput = document.getElementById('paste-source-input');
const btnPasteSubmit = document.getElementById('btn-paste-submit');
const pdfDropZone = document.getElementById('pdf-drop-zone');
const pdfFileInput = document.getElementById('pdf-file-input');
const photoDropZone = document.getElementById('photo-drop-zone');
const photoFileInput = document.getElementById('photo-file-input');
const dashboardSearchInput = document.getElementById('dashboard-search-input');
const btnSearchClear = document.getElementById('btn-search-clear');
const btnSearchSubmit = document.getElementById('btn-search-submit');
const categorySearchInput = document.getElementById('category-search-input');
const btnCategorySearchClear = document.getElementById('btn-category-search-clear');
const btnCategorySearchSubmit = document.getElementById('btn-category-search-submit');
const dashboardSearchSuggestions = document.getElementById('dashboard-search-suggestions');
const categorySearchSuggestions = document.getElementById('category-search-suggestions');
let currentSearchQuery = "";

function updateSearchClearButtons() {
  const q1 = dashboardSearchInput ? dashboardSearchInput.value.trim() : '';
  const q2 = categorySearchInput ? categorySearchInput.value.trim() : '';
  if (btnSearchClear) btnSearchClear.classList.toggle('hidden', q1 === '');
  if (btnCategorySearchClear) btnCategorySearchClear.classList.toggle('hidden', q2 === '');
}

function hideSearchSuggestions() {
  if (dashboardSearchSuggestions) dashboardSearchSuggestions.classList.add('hidden');
  if (categorySearchSuggestions) categorySearchSuggestions.classList.add('hidden');
}

function handleClearSearch() {
  if (dashboardSearchInput) dashboardSearchInput.value = '';
  if (categorySearchInput) categorySearchInput.value = '';
  currentSearchQuery = '';
  updateSearchClearButtons();
  hideSearchSuggestions();
  if (currentView === 'category' && activeCategory === null) {
    navigateTo('dashboard');
  }
}

const categoriesGrid = document.getElementById('categories-grid');

// Settings & Category Modal Elements
const settingsCategoriesList = document.getElementById('settings-categories-list');
const btnOpenAddCategory = document.getElementById('btn-open-add-category');
const modalCategory = document.getElementById('modal-category');
const modalCategoryTitle = document.getElementById('modal-category-title');
const categoryForm = document.getElementById('category-form');
const categoryIdInput = document.getElementById('category-id');
const categoryNameInput = document.getElementById('category-name-input');
const categoryPluralInput = document.getElementById('category-plural-input');
const categoryColorInput = document.getElementById('category-color-input');
const categoryOrderInput = document.getElementById('category-order-input');
const categoryIconInput = document.getElementById('category-icon-input');
const categoryIconGrid = document.getElementById('category-icon-grid');
const btnCloseCategoryModal = document.getElementById('btn-close-category-modal');
const btnCancelCategory = document.getElementById('btn-cancel-category');
const modalDeleteCategory = document.getElementById('modal-delete-category');
const deleteCategoryWarningText = document.getElementById('delete-category-warning-text');
const deleteTargetCategorySelect = document.getElementById('delete-target-category-select');
const btnCloseDeleteModal = document.getElementById('btn-close-delete-modal');
const btnCancelDeleteCategory = document.getElementById('btn-cancel-delete-category');
const btnConfirmDeleteCategory = document.getElementById('btn-confirm-delete-category');

// Category View Elements
const btnBackToDashboard = document.getElementById('btn-back-to-dashboard');
const categoryTitle = document.getElementById('category-title');
const recipesGrid = document.getElementById('recipes-grid');
const categorySortSelect = document.getElementById('category-sort-select');
let currentCategorySort = 'alpha-asc';
const PINNED_RECENT_COUNT = 5; // newest recipes per category that stay on top
let currentCategoryFilter = 'all';
let currentRawRecipeList = [];

// Recipe View Elements
const btnBackToCategory = document.getElementById('btn-back-to-category');
const detailImage = document.getElementById('detail-image');
const detailTitle = document.getElementById('detail-title');
const detailCategoryBadge = document.getElementById('detail-category-badge');
const detailFavoriteBadge = document.getElementById('detail-favorite-badge');
const detailStatusPill = document.getElementById('detail-status-pill');
const btnDetailToggleFav = document.getElementById('btn-detail-toggle-fav');
const btnDetailToggleStatus = document.getElementById('btn-detail-toggle-status');
const detailSourceLink = document.getElementById('detail-source-link');
const sourceLinkContainer = document.getElementById('source-link-container');
const servingsDisplay = document.getElementById('servings-display');
const btnServingsDec = document.getElementById('btn-servings-dec');
const btnServingsInc = document.getElementById('btn-servings-inc');
const ingredientsList = document.getElementById('ingredients-list');
const instructionsList = document.getElementById('instructions-list');
const btnDeleteRecipe = document.getElementById('btn-delete-recipe');
const recipeCategorySelect = document.getElementById('recipe-category-select');

// Nutrition Elements
const nutrCalories = document.getElementById('nutr-calories');
const nutrProtein = document.getElementById('nutr-protein');
const nutrCarbs = document.getElementById('nutr-carbs');
const nutrFat = document.getElementById('nutr-fat');
const macroBarProtein = document.getElementById('macro-bar-protein');
const macroBarCarbs = document.getElementById('macro-bar-carbs');
const macroBarFat = document.getElementById('macro-bar-fat');
const macroPctProtein = document.getElementById('macro-pct-protein');
const macroPctCarbs = document.getElementById('macro-pct-carbs');
const macroPctFat = document.getElementById('macro-pct-fat');
const totalNutritionSummary = document.getElementById('total-nutrition-summary');
// Manual Form Elements
const manualView = document.getElementById('manual-view');
const btnShowManual = document.getElementById('btn-show-manual');
const btnBackFromManual = document.getElementById('btn-back-from-manual');
const manualRecipeForm = document.getElementById('manual-recipe-form');
const manualTitle = document.getElementById('manual-title');
const manualCategory = document.getElementById('manual-category');
const manualServings = document.getElementById('manual-servings');
const manualCookedStatus = document.getElementById('manual-cooked-status');
const manualIsFavorite = document.getElementById('manual-is-favorite');
const manualSource = document.getElementById('manual-source');
const manualImageUrl = document.getElementById('manual-image-url');
const manualImageFile = document.getElementById('manual-image-file');
const btnGenerateAiImage = document.getElementById('btn-generate-ai-image');
const manualImagePreview = document.getElementById('manual-image-preview');
const manualImagePreviewContainer = document.getElementById('manual-image-preview-container');
const btnRemovePreview = document.getElementById('btn-remove-preview');
const btnQuickUploadImage = document.getElementById('btn-quick-upload-image');
const detailImageFileInput = document.getElementById('detail-image-file-input');
const manualCalories = document.getElementById('manual-calories');
const manualProtein = document.getElementById('manual-protein');
const manualCarbs = document.getElementById('manual-carbs');
const manualFat = document.getElementById('manual-fat');
const manualIngredients = document.getElementById('manual-ingredients');
const manualInstructions = document.getElementById('manual-instructions');
const btnEditRecipe = document.getElementById('btn-edit-recipe');
const manualViewTitle = document.querySelector('#manual-view .category-heading');

// Phase 3 Elements
const manualNotes = document.getElementById('manual-notes');
const detailNotesSection = document.getElementById('detail-notes-section');
const detailNotesText = document.getElementById('detail-notes-text');
const btnExportKeep = document.getElementById('btn-export-keep');
const btnExportAi = document.getElementById('btn-export-ai');
const btnStartCooking = document.getElementById('btn-start-cooking');
const cookingOverlay = document.getElementById('cooking-overlay');
const btnCloseCooking = document.getElementById('btn-close-cooking');
const cookingRecipeTitle = document.getElementById('cooking-recipe-title');
const cookingStepText = document.getElementById('cooking-step-text');
const cookingStepIndicator = document.getElementById('cooking-step-indicator');
const cookingProgressFill = document.getElementById('cooking-progress-fill');
const btnCookingPrev = document.getElementById('btn-cooking-prev');
const btnCookingNext = document.getElementById('btn-cooking-next');
const cookingIngredientsList = document.getElementById('cooking-ingredients-list');
const cookingServingsDisplay = document.getElementById('cooking-servings-display');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadCategories();
  loadRecipes();
  initTheme();
  initCategoryModals();
  initAccessibility();
  initDesignSwitch();
  
  // Header / Navigation Events
  if (logoHome) logoHome.addEventListener('click', () => navigateTo('dashboard'));
  if (themeToggle) themeToggle.addEventListener('click', toggleTheme);
  if (btnSettings) btnSettings.addEventListener('click', () => navigateTo('settings'));
  
  // Dashboard Events
  if (btnScrapeSubmit) {
    btnScrapeSubmit.addEventListener('click', handleScrapeImport);
  }
  if (btnPasteSubmit) {
    btnPasteSubmit.addEventListener('click', handlePasteImport);
  }
  if (scrapeUrl) {
    scrapeUrl.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleScrapeImport(e);
      }
    });
  }
  // Search Events: Only submit full search on Enter or clicking search button; live suggestions on typing
  if (dashboardSearchInput) {
    dashboardSearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hideSearchSuggestions();
        handleGlobalSearch(dashboardSearchInput.value);
      } else if (e.key === 'Escape') {
        hideSearchSuggestions();
      }
    });
    dashboardSearchInput.addEventListener('input', (e) => {
      updateSearchClearButtons();
      renderSearchSuggestions(e.target.value, dashboardSearchSuggestions);
    });
    dashboardSearchInput.addEventListener('focus', (e) => {
      if (e.target.value.trim().length >= 1) {
        renderSearchSuggestions(e.target.value, dashboardSearchSuggestions);
      }
    });
  }
  if (btnSearchSubmit) {
    btnSearchSubmit.addEventListener('click', () => {
      hideSearchSuggestions();
      handleGlobalSearch(dashboardSearchInput ? dashboardSearchInput.value : '');
    });
  }
  if (btnSearchClear) {
    btnSearchClear.addEventListener('click', handleClearSearch);
  }

  if (categorySearchInput) {
    categorySearchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        hideSearchSuggestions();
        handleGlobalSearch(categorySearchInput.value);
      } else if (e.key === 'Escape') {
        hideSearchSuggestions();
      }
    });
    categorySearchInput.addEventListener('input', (e) => {
      updateSearchClearButtons();
      renderSearchSuggestions(e.target.value, categorySearchSuggestions);
    });
    categorySearchInput.addEventListener('focus', (e) => {
      if (e.target.value.trim().length >= 1) {
        renderSearchSuggestions(e.target.value, categorySearchSuggestions);
      }
    });
  }
  if (btnCategorySearchSubmit) {
    btnCategorySearchSubmit.addEventListener('click', () => {
      hideSearchSuggestions();
      handleGlobalSearch(categorySearchInput ? categorySearchInput.value : '');
    });
  }
  if (btnCategorySearchClear) {
    btnCategorySearchClear.addEventListener('click', handleClearSearch);
  }

  // Close live search dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      hideSearchSuggestions();
    }
  });
  
  // PDF Upload Events
  if (pdfDropZone) pdfDropZone.addEventListener('click', () => pdfFileInput.click());
  if (pdfFileInput) pdfFileInput.addEventListener('change', handleFileSelect);
  setupDragAndDrop();

  // Photo OCR Upload Events
  if (photoDropZone) photoDropZone.addEventListener('click', () => photoFileInput.click());
  if (photoFileInput) photoFileInput.addEventListener('change', handlePhotoSelect);
  setupPhotoDragAndDrop();

  // Top Navigation Tab Events
  if (navBtnDashboard) navBtnDashboard.addEventListener('click', () => navigateTo('dashboard'));
  if (navBtnPlanner) navBtnPlanner.addEventListener('click', () => navigateTo('weekly-planner'));
  if (navBtnAdd) navBtnAdd.addEventListener('click', () => navigateTo('add-recipe'));
  if (navBtnSettings) navBtnSettings.addEventListener('click', () => navigateTo('settings'));

  // Navigation Back Buttons
  if (btnBackToDashboard) btnBackToDashboard.addEventListener('click', () => navigateTo('dashboard'));
  if (btnBackToCategory) {
    btnBackToCategory.addEventListener('click', () => {
      if (recipeReturnView === 'pantry') {
        navigateTo('pantry');
      } else if (activeCategory) {
        openCategory(activeCategory);
      } else {
        navigateTo('dashboard');
      }
    });
  }

  // Servings Scaling & Actions
  if (btnServingsDec) btnServingsDec.addEventListener('click', () => adjustServings(-1));
  if (btnServingsInc) btnServingsInc.addEventListener('click', () => adjustServings(1));
  if (btnDeleteRecipe) btnDeleteRecipe.addEventListener('click', handleDeleteRecipe);
  if (recipeCategorySelect) recipeCategorySelect.addEventListener('change', handleCategoryChange);
  if (btnEditRecipe) {
    btnEditRecipe.addEventListener('click', handleEditRecipe);
  }
  if (btnDetailToggleFav) {
    btnDetailToggleFav.addEventListener('click', handleDetailToggleFav);
  }
  if (btnDetailToggleStatus) {
    btnDetailToggleStatus.addEventListener('click', handleDetailToggleStatus);
  }

  // Category Quick Filter Chips
  document.querySelectorAll('.category-filter-bar .filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.category-filter-bar .filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategoryFilter = chip.dataset.filter || 'all';
      applySortAndRenderRecipes();
    });
  });
  
  // Manual Form Events
  if (btnShowManual) {
    btnShowManual.addEventListener('click', () => {
      editModeActiveRecipeId = null;
      if (manualRecipeForm) manualRecipeForm.reset();
      if (manualSource) manualSource.value = '';
      if (manualCookedStatus) manualCookedStatus.value = 'new';
      if (manualIsFavorite) manualIsFavorite.checked = false;
      if (manualViewTitle) manualViewTitle.textContent = "Rezept manuell schreiben";
      if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
      if (manualImagePreview) manualImagePreview.src = '';
      navigateTo('manual');
    });
  }
  if (btnBackFromManual) {
    btnBackFromManual.addEventListener('click', () => navigateTo('dashboard'));
  }
  if (manualRecipeForm) {
    manualRecipeForm.addEventListener('submit', handleManualSubmit);
  }

  // Image Upload Events for Manual/Edit Form
  if (manualImageFile) {
    manualImageFile.addEventListener('change', handleManualImageUpload);
  }
  if (manualImageUrl) {
    manualImageUrl.addEventListener('input', () => {
      const val = manualImageUrl.value.trim();
      if (val) {
        if (manualImagePreview) manualImagePreview.src = val;
        if (manualImagePreviewContainer) manualImagePreviewContainer.classList.remove('hidden');
      } else {
        if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
        if (manualImagePreview) manualImagePreview.src = '';
      }
    });
  }
  if (btnRemovePreview) {
    btnRemovePreview.addEventListener('click', () => {
      if (manualImageUrl) manualImageUrl.value = '';
      if (manualImageFile) manualImageFile.value = '';
      if (manualImagePreview) manualImagePreview.src = '';
      if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
    });
  }

  if (categorySortSelect) {
    categorySortSelect.addEventListener('change', (e) => {
      currentCategorySort = e.target.value;
      applySortAndRenderRecipes();
    });
  }

  if (btnGenerateAiImage) {
    btnGenerateAiImage.addEventListener('click', handleGenerateRecipeImageAi);
  }

  // Quick photo upload from Detail View Hero
  if (btnQuickUploadImage && detailImageFileInput) {
    btnQuickUploadImage.addEventListener('click', (e) => {
      e.stopPropagation();
      detailImageFileInput.click();
    });
    detailImageFileInput.addEventListener('change', handleDetailPhotoUpload);
  }

  // Phase 3 Event Listeners
  if (btnExportKeep) btnExportKeep.addEventListener('click', handleExportKeep);
  if (btnExportAi) btnExportAi.addEventListener('click', handleExportAi);
  if (btnStartCooking) btnStartCooking.addEventListener('click', handleStartCooking);
  if (btnCloseCooking) btnCloseCooking.addEventListener('click', handleCloseCooking);
  if (btnCookingPrev) btnCookingPrev.addEventListener('click', handleCookingPrev);
  if (btnCookingNext) btnCookingNext.addEventListener('click', handleCookingNext);

  // "What can I cook?" ingredient search
  if (navBtnPantry) navBtnPantry.addEventListener('click', () => navigateTo('pantry'));
  initPantrySearch();

  // Initialize weekly plan
  loadWeeklyPlan();
  setupWeeklyPlannerDragAndDrop();
});

// SPA View Manager
function navigateTo(view) {
  currentView = view;
  
  // Hide all sections
  dashboardView.classList.add('hidden');
  categoryView.classList.add('hidden');
  recipeView.classList.add('hidden');
  if (manualView) manualView.classList.add('hidden');
  if (weeklyPlannerView) weeklyPlannerView.classList.add('hidden');
  if (pantryView) pantryView.classList.add('hidden');
  if (addRecipeView) addRecipeView.classList.add('hidden');
  if (settingsView) settingsView.classList.add('hidden');
  
  // Manage Navigation Tabs Active Class
  if (navBtnDashboard) navBtnDashboard.classList.remove('active');
  if (navBtnPlanner) navBtnPlanner.classList.remove('active');
  if (navBtnPantry) navBtnPantry.classList.remove('active');
  if (navBtnAdd) navBtnAdd.classList.remove('active');
  if (navBtnSettings) navBtnSettings.classList.remove('active');

  // Show active section and highlight tabs
  if (view === 'dashboard') {
    dashboardView.classList.remove('hidden');
    if (navBtnDashboard) navBtnDashboard.classList.add('active');
    activeCategory = null;
    dashboardSearchInput.value = '';
    if (categorySearchInput) categorySearchInput.value = '';
    currentSearchQuery = '';
    updateSearchClearButtons();
    editModeActiveRecipeId = null;
    loadRecipes(); // refresh counts
  } else if (view === 'pantry') {
    if (pantryView) pantryView.classList.remove('hidden');
    if (navBtnPantry) navBtnPantry.classList.add('active');
    loadPantrySuggestions();
    runPantrySearch();
  } else if (view === 'weekly-planner') {
    if (weeklyPlannerView) weeklyPlannerView.classList.remove('hidden');
    if (navBtnPlanner) navBtnPlanner.classList.add('active');
    loadWeeklyPlan();
  } else if (view === 'add-recipe') {
    if (addRecipeView) addRecipeView.classList.remove('hidden');
    if (navBtnAdd) navBtnAdd.classList.add('active');
    // Clear scraper inputs
    if (scrapeUrl) scrapeUrl.value = '';
  } else if (view === 'settings') {
    if (settingsView) settingsView.classList.remove('hidden');
    if (navBtnSettings) navBtnSettings.classList.add('active');
    renderSettingsCategories();
  } else if (view === 'category') {
    categoryView.classList.remove('hidden');
    if (navBtnDashboard) navBtnDashboard.classList.add('active');
  } else if (view === 'recipe') {
    recipeView.classList.remove('hidden');
  } else if (view === 'manual') {
    if (manualView) {
      manualView.classList.remove('hidden');
      if (navBtnAdd) navBtnAdd.classList.add('active');
      if (editModeActiveRecipeId === null) {
        if (manualViewTitle) manualViewTitle.textContent = "Rezept manuell schreiben";
        manualRecipeForm.reset();
        if (manualCookedStatus) manualCookedStatus.value = 'new';
        if (manualIsFavorite) manualIsFavorite.checked = false;
      }
    }
  }
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Sort and filter helper
function sortRecipeList(list, sortOrder) {
  const sorted = [...list];
  switch (sortOrder) {
    case 'alpha-asc':
      sorted.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'de', { sensitivity: 'base', numeric: true }));
      break;
    case 'alpha-desc':
      sorted.sort((a, b) => (b.title || '').localeCompare(a.title || '', 'de', { sensitivity: 'base', numeric: true }));
      break;
    case 'newest':
      sorted.sort((a, b) => (b.id || 0) - (a.id || 0));
      break;
    case 'oldest':
      sorted.sort((a, b) => (a.id || 0) - (b.id || 0));
      break;
    case 'favorites-first':
      sorted.sort((a, b) => {
        const favA = a.is_favorite ? 1 : 0;
        const favB = b.is_favorite ? 1 : 0;
        if (favB !== favA) return favB - favA;
        return (a.title || '').localeCompare(b.title || '', 'de', { sensitivity: 'base', numeric: true });
      });
      break;
    case 'cooked-first':
      sorted.sort((a, b) => {
        const cA = a.cooked_status === 'cooked' ? 1 : 0;
        const cB = b.cooked_status === 'cooked' ? 1 : 0;
        if (cB !== cA) return cB - cA;
        return (a.title || '').localeCompare(b.title || '', 'de', { sensitivity: 'base', numeric: true });
      });
      break;
    case 'new-first':
      sorted.sort((a, b) => {
        const nA = a.cooked_status !== 'cooked' ? 1 : 0;
        const nB = b.cooked_status !== 'cooked' ? 1 : 0;
        if (nB !== nA) return nB - nA;
        return (a.title || '').localeCompare(b.title || '', 'de', { sensitivity: 'base', numeric: true });
      });
      break;
    default:
      sorted.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'de', { sensitivity: 'base', numeric: true }));
  }
  return sorted;
}

function applySortAndRenderRecipes() {
  let filtered = currentRawRecipeList;
  if (currentCategoryFilter === 'favorites') {
    filtered = filtered.filter(r => !!r.is_favorite);
  } else if (currentCategoryFilter === 'cooked') {
    filtered = filtered.filter(r => r.cooked_status === 'cooked');
  } else if (currentCategoryFilter === 'new') {
    filtered = filtered.filter(r => r.cooked_status !== 'cooked');
  }
  const sorted = sortRecipeList(filtered, currentCategorySort);

  // In a category (not in search results) the most recently added recipes stay pinned on top,
  // newest first; everything else follows in the chosen sort order.
  if (activeCategory === null) {
    renderRecipesGrid(sorted);
    return;
  }
  const pinnedIds = new Set(
    [...currentRawRecipeList]
      .sort((a, b) => (b.id || 0) - (a.id || 0))
      .slice(0, PINNED_RECENT_COUNT)
      .map(r => r.id)
  );
  const pinned = sorted.filter(r => pinnedIds.has(r.id)).sort((a, b) => (b.id || 0) - (a.id || 0));
  const rest = sorted.filter(r => !pinnedIds.has(r.id));
  renderRecipesGrid([...pinned, ...rest], pinnedIds);
}

// Open Category List View
function openCategory(category, searchResultList = null) {
  activeCategory = category;
  navigateTo('category');
  
  if (categorySortSelect) {
    categorySortSelect.value = currentCategorySort;
  }

  // Synchronize category filter chips active state
  document.querySelectorAll('.category-filter-bar .filter-chip').forEach(chip => {
    chip.classList.toggle('active', (chip.dataset.filter || 'all') === currentCategoryFilter);
  });

  if (searchResultList !== null) {
    currentRawRecipeList = searchResultList;
    const count = searchResultList.length;
    const countLabel = count === 1 ? '1 Rezept' : `${count} Rezepte`;
    categoryTitle.textContent = currentSearchQuery 
      ? `Suchergebnisse: "${currentSearchQuery}" (${countLabel})`
      : `Suchergebnisse (${countLabel})`;

    if (categorySearchInput) categorySearchInput.value = currentSearchQuery;
    if (dashboardSearchInput) dashboardSearchInput.value = currentSearchQuery;
    updateSearchClearButtons();

    applySortAndRenderRecipes();
  } else {
    currentSearchQuery = '';
    if (categorySearchInput) categorySearchInput.value = '';
    if (dashboardSearchInput) dashboardSearchInput.value = '';
    updateSearchClearButtons();

    categoryTitle.textContent = getCategoryPlural(category);
    const filtered = recipes.filter(r => getEffectiveCategory(r) === category);
    currentRawRecipeList = filtered;
    applySortAndRenderRecipes();
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getCategoryPlural(cat) {
  return cat || 'Rezepte';
}

// Fallback category: 'Hauptspeise' if it still exists, otherwise the first category (mirrors js/db.js)
const PREFERRED_DEFAULT_CATEGORY = 'Hauptspeise';

function getDefaultCategoryName() {
  if (categoriesMap[PREFERRED_DEFAULT_CATEGORY]) return PREFERRED_DEFAULT_CATEGORY;
  return categories[0]?.name || PREFERRED_DEFAULT_CATEGORY;
}

// Maps a recipe's category onto an existing category (legacy/unknown names land in the default category)
function getEffectiveCategory(recipe) {
  let cat = recipe.category;
  if (cat === 'Backen') cat = 'Backen süß';
  return (cat && categoriesMap[cat]) ? cat : getDefaultCategoryName();
}

// Formats a quantity German-style: decimal comma, kitchen fractions for spoon/piece units
const METRIC_UNITS = ['g', 'ml', 'mg', 'cl', 'dl'];
const LARGE_METRIC_UNITS = ['kg', 'l'];
const KITCHEN_FRACTIONS = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];

function formatQuantity(qty, unit) {
  if (qty === null || qty === undefined || isNaN(qty)) return '';
  const u = (unit || '').toLowerCase().replace(/\.$/, '');

  if (METRIC_UNITS.includes(u)) {
    // Weights/volumes: whole numbers from 10 upwards, otherwise max. 1 decimal
    const rounded = qty >= 10 ? Math.round(qty) : Math.round(qty * 10) / 10;
    return rounded.toLocaleString('de-DE', { maximumFractionDigits: 1 });
  }
  if (LARGE_METRIC_UNITS.includes(u)) {
    // kg / l: up to 2 decimals (e.g. "1,25 kg")
    return (Math.round(qty * 100) / 100).toLocaleString('de-DE', { maximumFractionDigits: 2 });
  }

  const whole = Math.floor(qty);
  const frac = qty - whole;
  if (frac < 0.05) return String(whole || qty.toLocaleString('de-DE', { maximumFractionDigits: 2 }));
  if (frac > 0.95) return String(whole + 1);
  const match = KITCHEN_FRACTIONS.find(([value]) => Math.abs(frac - value) < 0.04);
  if (match) return whole > 0 ? `${whole} ${match[1]}` : match[1];
  return (Math.round(qty * 10) / 10).toLocaleString('de-DE', { maximumFractionDigits: 1 });
}

// ==================== Toast Notifications ====================

function getToastContainer() {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }
  return container;
}

// type: 'success' | 'error' | 'info'
function showToast(message, type = 'info', duration = null) {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.setAttribute('role', type === 'error' ? 'alert' : 'status');
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} toast-icon"></i>
    <div class="toast-message"></div>
    <button type="button" class="toast-close" title="Schließen"><i class="fa-solid fa-xmark"></i></button>
  `;
  toast.querySelector('.toast-message').textContent = message;

  const close = () => {
    if (toast.classList.contains('toast-leaving')) return;
    toast.classList.add('toast-leaving');
    setTimeout(() => toast.remove(), 250);
  };
  toast.querySelector('.toast-close').addEventListener('click', close);

  getToastContainer().appendChild(toast);
  // Longer messages and errors stay visible longer
  const autoMs = duration || Math.min(12000, (type === 'error' ? 6000 : 3500) + message.length * 30);
  setTimeout(close, autoMs);
}

// Theme Management
function initTheme() {
  const savedTheme = localStorage.getItem('kochkiste.theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    document.body.classList.remove('light-theme');
    themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('kochkiste.theme', isLight ? 'light' : 'dark');
  themeToggle.innerHTML = isLight ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

// Fetch Categories & Populate Dropdowns and Dashboard
async function loadCategories() {
  try {
    const response = await apiFetch('/api/categories');
    if (!response.ok) throw new Error("Kategorien konnten nicht geladen werden.");
    categories = await response.json();
    categoriesMap = {};
    categories.forEach(c => {
      categoriesMap[c.name] = c;
    });

    renderCategoriesGrid();
    populateCategoryDropdowns();

    if (currentView === 'settings') {
      renderSettingsCategories();
    }
  } catch (error) {
    console.error("Failed to load categories:", error);
  }
}

// Fetch Recipes & Update Dashboard Counts
async function loadRecipes() {
  try {
    const response = await apiFetch('/api/recipes');
    recipes = await response.json();
    updateCategoryCounts();
  } catch (error) {
    console.error("Failed to load recipes:", error);
  }
}

// Calculate and Render Folder Counts Dynamically
function updateCategoryCounts() {
  renderCategoriesGrid();
  if (currentView === 'settings') {
    renderSettingsCategories();
  }
}

function countRecipesPerCategory() {
  const counts = {};
  categories.forEach(c => { counts[c.name] = 0; });
  recipes.forEach(r => {
    const cat = getEffectiveCategory(r);
    if (counts[cat] !== undefined) counts[cat]++;
  });
  return counts;
}

function renderCategoriesGrid() {
  if (!categoriesGrid) return;
  if (categories.length === 0) {
    categoriesGrid.innerHTML = '<p style="color: var(--text-muted); grid-column: 1/-1; text-align: center; padding: 2rem;">Kategorien werden geladen...</p>';
    return;
  }

  const counts = countRecipesPerCategory();

  categoriesGrid.innerHTML = categories.map(cat => {
    const count = counts[cat.name] || 0;
    const countText = `${count} Rezept${count === 1 ? '' : 'e'}`;
    const iconClass = cat.icon || 'fa-utensils';
    const color = cat.color || 'var(--primary)';

    return `
      <div class="category-folder" data-category="${escapeHtml(cat.name)}" style="--c-theme: ${escapeHtml(color)}; cursor: pointer;" role="button" tabindex="0" aria-label="${escapeHtml(cat.name)}, ${countText}">
        <div class="folder-back"></div>
        <div class="folder-front">
          <i class="fa-solid ${escapeHtml(iconClass)} folder-icon"></i>
          <h3>${escapeHtml(cat.name)}</h3>
          <span class="count">${countText}</span>
        </div>
      </div>
    `;
  }).join('');

  // Attach click listener to each folder
  const folders = categoriesGrid.querySelectorAll('.category-folder');
  folders.forEach(folder => {
    folder.addEventListener('click', () => {
      const catName = folder.getAttribute('data-category');
      openCategory(catName);
    });
  });
}

function populateCategoryDropdowns() {
  const optionsHtml = categories.map(c => 
    `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`
  ).join('');

  if (recipeCategorySelect) {
    const currentVal = recipeCategorySelect.value;
    recipeCategorySelect.innerHTML = optionsHtml;
    if (currentVal && categoriesMap[currentVal]) {
      recipeCategorySelect.value = currentVal;
    }
  }

  if (manualCategory) {
    const currentVal = manualCategory.value;
    manualCategory.innerHTML = optionsHtml;
    if (currentVal && categoriesMap[currentVal]) {
      manualCategory.value = currentVal;
    }
  }
}

// ==================== Category Settings & Modals ====================

const CATEGORY_ICONS = [
  'fa-utensils', 'fa-leaf', 'fa-bowl-food', 'fa-ice-cream', 'fa-cake-candles', 
  'fa-bread-slice', 'fa-cookie', 'fa-baby', 'fa-mug-hot', 'fa-carrot', 
  'fa-pizza-slice', 'fa-burger', 'fa-fish', 'fa-cheese', 'fa-egg', 
  'fa-apple-whole', 'fa-pepper-hot', 'fa-wine-glass', 'fa-champagne-glasses', 
  'fa-fire', 'fa-kitchen-set', 'fa-seedling', 'fa-wheat-awn', 'fa-bacon',
  'fa-jar', 'fa-drumstick-bite', 'fa-martini-glass-citrus', 'fa-plate-wheat'
];

function initCategoryModals() {
  // Render icon picker items
  if (categoryIconGrid) {
    categoryIconGrid.innerHTML = CATEGORY_ICONS.map(icon => `
      <button type="button" class="icon-picker-item ${icon === 'fa-utensils' ? 'active' : ''}" data-icon="${icon}" title="${icon}">
        <i class="fa-solid ${icon}"></i>
      </button>
    `).join('');

    categoryIconGrid.querySelectorAll('.icon-picker-item').forEach(item => {
      item.addEventListener('click', () => {
        const iconName = item.getAttribute('data-icon');
        setSelectedIcon(iconName);
      });
    });
  }

  // Setup color presets
  const presetsContainer = document.getElementById('category-color-presets');
  if (presetsContainer) {
    presetsContainer.querySelectorAll('.color-preset').forEach(preset => {
      preset.addEventListener('click', () => {
        const color = preset.getAttribute('data-color');
        setSelectedColor(color);
      });
    });
  }

  if (categoryColorInput) {
    categoryColorInput.addEventListener('input', (e) => {
      setSelectedColor(e.target.value);
    });
  }

  // Open Add Category Modal
  if (btnOpenAddCategory) {
    btnOpenAddCategory.addEventListener('click', openAddCategoryModal);
  }

  // Close modals
  if (btnCloseCategoryModal) btnCloseCategoryModal.addEventListener('click', closeCategoryModal);
  if (btnCancelCategory) btnCancelCategory.addEventListener('click', closeCategoryModal);
  if (btnCloseDeleteModal) btnCloseDeleteModal.addEventListener('click', closeDeleteModal);
  if (btnCancelDeleteCategory) btnCancelDeleteCategory.addEventListener('click', closeDeleteModal);

  // Form submit
  if (categoryForm) {
    categoryForm.addEventListener('submit', handleCategoryFormSubmit);
  }

  // Delete confirm
  if (btnConfirmDeleteCategory) {
    btnConfirmDeleteCategory.addEventListener('click', handleConfirmDeleteCategory);
  }
}

function setSelectedIcon(icon) {
  if (categoryIconInput) categoryIconInput.value = icon;
  if (categoryIconGrid) {
    categoryIconGrid.querySelectorAll('.icon-picker-item').forEach(item => {
      if (item.getAttribute('data-icon') === icon) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }
}

function setSelectedColor(color) {
  if (categoryColorInput) categoryColorInput.value = color;
  const presetsContainer = document.getElementById('category-color-presets');
  if (presetsContainer) {
    presetsContainer.querySelectorAll('.color-preset').forEach(preset => {
      if (preset.getAttribute('data-color').toLowerCase() === color.toLowerCase()) {
        preset.classList.add('active');
      } else {
        preset.classList.remove('active');
      }
    });
  }
}

function openAddCategoryModal() {
  editingCategoryId = null;
  if (modalCategoryTitle) {
    modalCategoryTitle.innerHTML = '<i class="fa-solid fa-folder-plus"></i> Neue Kategorie anlegen';
  }
  if (categoryIdInput) categoryIdInput.value = '';
  if (categoryNameInput) categoryNameInput.value = '';
  if (categoryOrderInput) categoryOrderInput.value = (categories.length + 1) * 10;
  setSelectedColor('#10b981');
  setSelectedIcon('fa-utensils');

  rememberFocus();
  if (modalCategory) modalCategory.classList.remove('hidden');
  if (categoryNameInput) categoryNameInput.focus();
}

function openEditCategoryModal(id) {
  const cat = categories.find(c => c.id === id);
  if (!cat) return;

  editingCategoryId = id;
  if (modalCategoryTitle) {
    modalCategoryTitle.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Kategorie bearbeiten';
  }
  if (categoryIdInput) categoryIdInput.value = cat.id;
  if (categoryNameInput) categoryNameInput.value = cat.name;
  if (categoryOrderInput) categoryOrderInput.value = cat.sort_order || 0;
  setSelectedColor(cat.color || '#10b981');
  setSelectedIcon(cat.icon || 'fa-utensils');

  rememberFocus();
  if (modalCategory) modalCategory.classList.remove('hidden');
  if (categoryNameInput) categoryNameInput.focus();
}

function closeCategoryModal() {
  if (modalCategory) modalCategory.classList.add('hidden');
  editingCategoryId = null;
  restoreFocus();
}

async function handleCategoryFormSubmit(e) {
  e.preventDefault();
  const name = categoryNameInput.value.trim();
  const plural_name = name;
  const color = categoryColorInput.value;
  const icon = categoryIconInput.value || 'fa-utensils';
  const sort_order = parseInt(categoryOrderInput.value, 10) || 0;

  if (!name) {
    showToast("Bitte gib einen Namen für die Kategorie ein.", 'info');
    return;
  }

  const payload = { name, plural_name, color, icon, sort_order };

  try {
    let res;
    if (editingCategoryId) {
      res = await apiFetch(`/api/categories/${editingCategoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      res = await apiFetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    }

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Fehler beim Speichern der Kategorie.");
    }

    closeCategoryModal();
    await loadCategories();
    await loadRecipes();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function openDeleteCategoryModal(id) {
  if (categories.length <= 1) {
    showToast("Es muss mindestens eine Kategorie im System verbleiben.", 'info');
    return;
  }

  const cat = categories.find(c => c.id === id);
  if (!cat) return;

  deletingCategoryId = id;

  // Count recipes in this category
  const recipeCount = countRecipesPerCategory()[cat.name] || 0;

  if (deleteCategoryWarningText) {
    if (recipeCount > 0) {
      deleteCategoryWarningText.innerHTML = `Möchtest du die Kategorie <strong>"${escapeHtml(cat.name)}"</strong> wirklich löschen?<br><br>Es befinden sich aktuell <strong>${recipeCount} Rezept(e)</strong> in dieser Kategorie.`;
    } else {
      deleteCategoryWarningText.innerHTML = `Möchtest du die Kategorie <strong>"${escapeHtml(cat.name)}"</strong> wirklich löschen?`;
    }
  }

  // Populate remaining target categories
  const otherCats = categories.filter(c => c.id !== id);
  if (deleteTargetCategorySelect) {
    deleteTargetCategorySelect.innerHTML = otherCats.map(c => 
      `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`
    ).join('');
    // Preselect the default category if it is not the one being deleted
    const defaultCat = getDefaultCategoryName();
    if (otherCats.some(c => c.name === defaultCat)) deleteTargetCategorySelect.value = defaultCat;
  }

  rememberFocus();
  if (modalDeleteCategory) modalDeleteCategory.classList.remove('hidden');
  if (btnCancelDeleteCategory) btnCancelDeleteCategory.focus();
}

function closeDeleteModal() {
  if (modalDeleteCategory) modalDeleteCategory.classList.add('hidden');
  deletingCategoryId = null;
  restoreFocus();
}

async function handleConfirmDeleteCategory() {
  if (!deletingCategoryId) return;

  const targetCategory = deleteTargetCategorySelect ? deleteTargetCategorySelect.value : null;

  try {
    const res = await apiFetch(`/api/categories/${deletingCategoryId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetCategory })
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Fehler beim Löschen der Kategorie.");
    }

    closeDeleteModal();
    await loadCategories();
    await loadRecipes();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function renderSettingsCategories() {
  if (!settingsCategoriesList) return;
  if (categories.length === 0) {
    settingsCategoriesList.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Keine Kategorien vorhanden.</p>';
    return;
  }

  const counts = countRecipesPerCategory();

  settingsCategoriesList.innerHTML = categories.map(cat => {
    const count = counts[cat.name] || 0;
    const color = escapeHtml(cat.color || '#10b981');
    const iconClass = escapeHtml(cat.icon || 'fa-utensils');

    return `
      <div class="settings-category-row" data-id="${cat.id}">
        <div class="category-info-left">
          <div class="category-color-dot" style="background-color: ${color};"></div>
          <div class="category-icon-preview" style="color: ${color};">
            <i class="fa-solid ${iconClass}"></i>
          </div>
          <div class="category-text-meta">
            <span class="category-primary-name">${escapeHtml(cat.name)}</span>
            <span class="category-sub-plural">Sortierung: ${cat.sort_order || 0}</span>
          </div>
        </div>
        <div class="category-info-right">
          <span class="category-recipe-count-badge">${count} Rezept${count === 1 ? '' : 'e'}</span>
          <button type="button" class="btn-icon-action btn-action-edit" title="Kategorie bearbeiten" onclick="openEditCategoryModal(${cat.id})">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button type="button" class="btn-icon-action btn-action-delete" title="Kategorie löschen" onclick="openDeleteCategoryModal(${cat.id})">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Make modal functions accessible on window for onclick attributes
window.openEditCategoryModal = openEditCategoryModal;
window.openDeleteCategoryModal = openDeleteCategoryModal;

// Render Recipes Grid inside Category View
function renderRecipesGrid(list, pinnedIds = new Set()) {
  if (list.length === 0) {
    const emptyMsg = activeCategory === null && currentSearchQuery
      ? `Keine Rezepte für "${escapeHtml(currentSearchQuery)}" gefunden.`
      : 'Noch keine Rezepte in dieser Kategorie vorhanden.';
    recipesGrid.innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-bowl-food"></i>
        <p>${emptyMsg}</p>
      </div>
    `;
    return;
  }

  recipesGrid.innerHTML = list.map(recipe => {
    // Correctly handle image_url now that the DB yields it in getAllRecipes
    const hasImage = recipe.image_url && recipe.image_url.trim() !== '';
    const imageHtml = hasImage 
      ? `<img class="card-image" src="${escapeHtml(recipe.image_url)}" alt="${escapeHtml(recipe.title)}">`
      : `<div class="card-placeholder"><i class="fa-solid fa-bowl-food"></i></div>`;

    const isFav = !!recipe.is_favorite;
    const isCooked = recipe.cooked_status === 'cooked';
    const isPinned = pinnedIds.has(recipe.id);

    return `
      <div class="recipe-card${isPinned ? ' is-pinned' : ''}" draggable="true" ondragstart="handleRecipeDragStart(event, ${recipe.id})" onclick="viewRecipe(${recipe.id})" style="position: relative;" role="button" tabindex="0" aria-label="Rezept öffnen: ${escapeHtml(recipe.title)}">
        ${imageHtml}
        <div class="card-badges-container">
          ${isPinned ? '<span class="card-badge badge-pinned" title="Neu hinzugefügt – angepinnt"><i class="fa-solid fa-thumbtack"></i><span class="sr-only">Neu hinzugefügt, angepinnt</span></span>' : ''}
          ${isFav ? '<span class="card-badge badge-fav"><i class="fa-solid fa-star"></i> Klassiker</span>' : ''}
          <span class="card-badge ${isCooked ? 'badge-cooked' : 'badge-new'}">
            <i class="fa-solid ${isCooked ? 'fa-check' : 'fa-wand-magic-sparkles'}"></i> ${isCooked ? 'Gekocht' : 'Neu'}
          </span>
        </div>
        <button type="button" class="card-fav-btn ${isFav ? 'is-fav' : ''}" onclick="toggleCardFavorite(event, ${recipe.id})" title="${isFav ? 'Favorit / Klassiker entfernen' : 'Als Klassiker / Favorit markieren'}">
          <i class="fa-${isFav ? 'solid' : 'regular'} fa-star"></i>
        </button>
        <button class="card-schedule-btn" onclick="toggleScheduleMenu(event, ${recipe.id})" title="Zum Wochenplaner hinzufügen">
          <i class="fa-solid fa-calendar-plus"></i>
        </button>
        <div class="card-content">
          <h3 class="card-title">${escapeHtml(recipe.title)}</h3>
          <div class="card-meta">
            <span><i class="fa-solid fa-users"></i> ${escapeHtml(recipe.servings)} Port.</span>
            <span class="card-calories">${recipe.calories ? recipe.calories + ' kcal' : 'N/A'}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// Quick toggle favorite directly on card
async function toggleCardFavorite(event, id) {
  if (event) event.stopPropagation();
  try {
    const res = await apiFetch(`/api/recipes/${id}/toggle-favorite`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error("Fehler beim Aktualisieren des Favoritenstatus");
    const data = await res.json();
    
    // Update local cache in recipes list
    const r = recipes.find(item => item.id === id);
    if (r) r.is_favorite = data.is_favorite;
    
    // Update raw list for current view
    const rRaw = currentRawRecipeList.find(item => item.id === id);
    if (rRaw) rRaw.is_favorite = data.is_favorite;

    // Update active recipe if open
    if (activeRecipe && activeRecipe.id === id) {
      activeRecipe.is_favorite = data.is_favorite;
      updateDetailFavoriteUI(data.is_favorite);
    }

    applySortAndRenderRecipes();
  } catch (err) {
    console.error("toggleCardFavorite error:", err);
  }
}
window.toggleCardFavorite = toggleCardFavorite;

// Dynamic Live Search Suggestions
function renderSearchSuggestions(rawQuery, targetDropdown) {
  if (!targetDropdown) return;
  
  const query = (rawQuery || '').trim();
  if (query.length < 1) {
    targetDropdown.classList.add('hidden');
    targetDropdown.innerHTML = '';
    return;
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matchedRecipes = recipes.filter(r => {
    const title = (r.title || '').toLowerCase();
    const cat = (r.category || '').toLowerCase();
    const combined = `${title} ${cat}`;
    return words.every(word => combined.includes(word));
  });

  if (matchedRecipes.length === 0) {
    targetDropdown.innerHTML = `
      <div class="suggestion-empty">
        <i class="fa-solid fa-magnifying-glass"></i>
        <span>Keine passenden Rezepte gefunden</span>
      </div>
    `;
    targetDropdown.classList.remove('hidden');
    return;
  }

  // Display top 6 suggestions in dropdown
  const topMatches = matchedRecipes.slice(0, 6);
  const itemsHtml = topMatches.map(r => {
    const hasImage = r.image_url && r.image_url.trim() !== '';
    const imgHtml = hasImage
      ? `<img src="${escapeHtml(r.image_url)}" class="suggestion-thumb" alt="${escapeHtml(r.title)}">`
      : `<div class="suggestion-placeholder"><i class="fa-solid fa-bowl-food"></i></div>`;
    
    const catName = getEffectiveCategory(r);
    const catColor = escapeHtml(getCategoryColor(catName));
    const servingsText = r.servings ? `${r.servings} Port.` : '';
    const calText = r.calories ? `${r.calories} kcal` : '';
    const metaParts = [servingsText, calText].filter(Boolean).join(' • ');

    return `
      <div class="suggestion-item" onclick="selectSuggestion(${r.id})" role="button" tabindex="0">
        ${imgHtml}
        <div class="suggestion-info">
          <span class="suggestion-title">${escapeHtml(r.title)}</span>
          <div class="suggestion-meta">
            <span class="suggestion-badge" style="background-color: ${catColor}; color: ${getReadableTextColor(catColor)};">${escapeHtml(catName)}</span>
            ${metaParts ? `<span>${escapeHtml(metaParts)}</span>` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  const footerHtml = `
    <div class="suggestion-footer-action" role="button" tabindex="0">
      <span>Alle ${matchedRecipes.length} Ergebnisse ansehen</span>
      <i class="fa-solid fa-arrow-right"></i>
    </div>
  `;

  targetDropdown.innerHTML = itemsHtml + footerHtml;
  // Listener instead of inline onclick, so queries with quotes (e.g. "Oma's Kuchen") work
  targetDropdown.querySelector('.suggestion-footer-action').addEventListener('click', () => handleGlobalSearch(query));
  targetDropdown.classList.remove('hidden');
}

function selectSuggestion(recipeId) {
  hideSearchSuggestions();
  viewRecipe(recipeId);
}
window.selectSuggestion = selectSuggestion;

// Global search handler
function handleGlobalSearch(overrideQuery = null) {
  hideSearchSuggestions();
  let query = typeof overrideQuery === 'string' ? overrideQuery : '';
  if (!query) {
    if (categorySearchInput && categorySearchInput.value) {
      query = categorySearchInput.value;
    } else if (dashboardSearchInput && dashboardSearchInput.value) {
      query = dashboardSearchInput.value;
    }
  }

  const trimmed = query.trim();
  if (trimmed === '') {
    return;
  }

  currentSearchQuery = trimmed;
  if (dashboardSearchInput) dashboardSearchInput.value = trimmed;
  if (categorySearchInput) categorySearchInput.value = trimmed;
  updateSearchClearButtons();

  const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = recipes.filter(r => {
    const title = (r.title || '').toLowerCase();
    const cat = (r.category || '').toLowerCase();
    const combined = `${title} ${cat}`;
    return words.every(word => combined.includes(word));
  });

  openCategory(null, filtered);
}

// Drag & Drop Configuration
function setupDragAndDrop() {
  ['dragenter', 'dragover'].forEach(eventName => {
    pdfDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      pdfDropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    pdfDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      pdfDropZone.classList.remove('dragover');
    }, false);
  });

  pdfDropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = Array.from(dt.files).filter(f => f.type === 'application/pdf');
    if (files.length > 0) {
      uploadPdfFiles(files);
    } else {
      showToast("Bitte lade ausschließlich PDF-Dateien hoch.", 'info');
    }
  });
}

function handleFileSelect(e) {
  const files = Array.from(e.target.files).filter(f => f.type === 'application/pdf');
  if (files.length > 0) {
    uploadPdfFiles(files);
  }
}

// Upload Multiple PDF Files Handler
async function uploadPdfFiles(files) {
  loadingOverlay.classList.remove('hidden');
  let lastSavedId = null;
  let successCount = 0;
  let errors = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    loadingTitle.textContent = `PDF ${i + 1} von ${files.length} wird verarbeitet...`;
    loadingMessage.textContent = `Der KI-Chefkoch analysiert "${file.name}"...`;
    
    try {
      // Pull file bytes into javascript memory first to prevent Android Content Provider stream/locking failures in Chrome
      const arrayBuffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Datei konnte nicht vom Gerät gelesen werden."));
        reader.readAsArrayBuffer(file);
      });
      
      const fileBlob = new Blob([arrayBuffer], { type: 'application/pdf' });
      
      const formData = new FormData();
      formData.append('pdf', fileBlob, file.name);
      // 1. Gemini reads the PDF
      const response = await apiFetch('/api/recipes/upload-pdf', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Fehler beim Einlesen.");
      }
      
      const parsedRecipe = await response.json();
      
      // 2. Store parsed recipe in the local database
      const saveResponse = await apiFetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedRecipe)
      });
      
      if (saveResponse.status === 409) {
        const err = await saveResponse.json();
        errors.push(`"${file.name}": Existiert bereits als "${err.title}"`);
        lastSavedId = err.id;
        continue;
      }
      
      if (!saveResponse.ok) {
        throw new Error("Fehler beim Speichern in der Datenbank.");
      }
      
      const savedRecipe = await saveResponse.json();
      lastSavedId = savedRecipe.id;
      successCount++;
    } catch (error) {
      console.error(`Fehler bei Datei ${file.name}:`, error);
      errors.push(`"${file.name}": ${error.message}`);
    }
  }
  
  // Reset file input
  pdfFileInput.value = '';
  loadingOverlay.classList.add('hidden');

  // Refresh database list in memory
  await loadRecipes();

  // Show summary alert if there were errors or multiple imports
  if (errors.length > 0) {
    showToast(`Import-Ergebnis:\n- ${successCount} Rezept(e) erfolgreich importiert.\n- ${errors.length} Fehler:\n${errors.join('\n')}`, 'error');
  } else if (files.length > 1) {
    showToast(`${successCount} Rezepte erfolgreich importiert!`, 'success');
  }

  // If we imported at least one recipe
  if (lastSavedId) {
    if (files.length === 1) {
      // For a single file, open it directly
      await viewRecipe(lastSavedId);
    } else {
      // For multiple files, go to dashboard to see all new additions
      navigateTo('dashboard');
    }
  }
}

// Photo OCR Drag & Drop Configuration
function setupPhotoDragAndDrop() {
  if (!photoDropZone) return;

  ['dragenter', 'dragover'].forEach(eventName => {
    photoDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      photoDropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    photoDropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      photoDropZone.classList.remove('dragover');
    }, false);
  });

  photoDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    const dt = e.dataTransfer;
    const files = Array.from(dt.files).filter(f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|bmp|tiff)$/i.test(f.name));
    if (files.length > 0) {
      uploadPhotoFiles(files);
    } else {
      showToast("Bitte lade ausschließlich Bilddateien hoch (z. B. JPG, PNG, WebP, HEIC).", 'info');
    }
  });
}

function handlePhotoSelect(e) {
  const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|bmp|tiff)$/i.test(f.name));
  if (photoFileInput) photoFileInput.value = '';
  if (files.length > 0) {
    uploadPhotoFiles(files);
  }
}

// Upload Multiple Photo Files Handler (OCR via Gemini Vision)
async function uploadPhotoFiles(files) {
  loadingOverlay.classList.remove('hidden');
  let lastSavedId = null;
  let successCount = 0;
  let errors = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    loadingTitle.textContent = `Foto ${i + 1} von ${files.length} wird verarbeitet...`;
    loadingMessage.textContent = `OCR-Textanalyse & Rezept-Erkennung für "${file.name}"...`;

    try {
      // Read array buffer to handle mobile file streamers safely
      const arrayBuffer = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Datei konnte nicht vom Gerät gelesen werden."));
        reader.readAsArrayBuffer(file);
      });

      const fileBlob = new Blob([arrayBuffer], { type: file.type || 'image/jpeg' });

      const formData = new FormData();
      formData.append('photo', fileBlob, file.name);

      // 1. Gemini reads the photo
      const response = await apiFetch('/api/recipes/upload-photo-ocr', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || "Fehler beim Auslesen des Fotos.");
      }

      const parsedRecipe = await response.json();

      // 2. Store parsed recipe in the local database
      const saveResponse = await apiFetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedRecipe)
      });

      if (saveResponse.status === 409) {
        const err = await saveResponse.json();
        const displayRecipeTitle = parsedRecipe.title ? `"${parsedRecipe.title}"` : `"${file.name}"`;
        errors.push(`${displayRecipeTitle}: Existiert bereits als "${err.title}"`);
        lastSavedId = err.id;
        continue;
      }

      if (!saveResponse.ok) {
        throw new Error("Fehler beim Speichern in der Datenbank.");
      }

      const savedRecipe = await saveResponse.json();
      lastSavedId = savedRecipe.id;
      successCount++;
    } catch (error) {
      console.error(`Fehler bei Foto ${file.name}:`, error);
      errors.push(`"${file.name}": ${error.message}`);
    }
  }

  // Reset file input again to be sure
  if (photoFileInput) photoFileInput.value = '';
  loadingOverlay.classList.add('hidden');

  // Refresh database list in memory
  await loadRecipes();

  // Show summary alert if there were errors or multiple imports
  if (errors.length > 0) {
    showToast(`Foto-Import:\n- ${successCount} Rezept(e) erfolgreich importiert.\n- ${errors.length} Fehler:\n${errors.join('\n')}`, 'error');
  } else if (files.length > 1) {
    showToast(`${successCount} Foto-Rezepte erfolgreich per OCR eingelesen!`, 'success');
  }

  // If we imported at least one recipe
  if (lastSavedId) {
    if (files.length === 1) {
      // For a single file, open it directly so the user can verify
      await viewRecipe(lastSavedId);
    } else {
      // For multiple files, go to dashboard
      navigateTo('dashboard');
    }
  }
}

// Import URL (Scraping) Handler
async function handleScrapeImport(e) {
  if (e && e.preventDefault) e.preventDefault();
  const url = scrapeUrl.value.trim();
  if (!url) return;
  
  loadingTitle.textContent = "Rezept wird importiert …";
  loadingMessage.textContent = "Import wird gestartet …";
  loadingOverlay.classList.remove('hidden');
  
  try {
    // 1. Start import job (runs in the browser, see js/api.js)
    const startResponse = await apiFetch('/api/recipes/import-jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    
    if (startResponse.status === 409) {
      const err = await startResponse.json();
      showToast(`Dieses Rezept existiert bereits als "${err.title}"!\nDu wirst nun dorthin weitergeleitet.`, 'info');
      scrapeUrl.value = '';
      await loadRecipes();
      await viewRecipe(err.id);
      return;
    }
    
    if (!startResponse.ok) {
      const err = await startResponse.json().catch(() => ({}));
      throw new Error(err.error || "Fehler beim Auslesen des Rezept-Links.");
    }
    
    const { id: jobId } = await startResponse.json();
    const parsedRecipe = await waitForImportJob(jobId);
    
    // 2. Save parsed recipe
    const saveResponse = await apiFetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsedRecipe)
    });
    
    if (saveResponse.status === 409) {
      const err = await saveResponse.json();
      showToast(`Dieses Rezept existiert bereits als "${err.title}"!\nDu wirst nun dorthin weitergeleitet.`, 'info');
      scrapeUrl.value = '';
      await loadRecipes();
      await viewRecipe(err.id);
      return;
    }
    
    if (!saveResponse.ok) {
      throw new Error("Fehler beim Speichern des Rezepts.");
    }
    
    const savedRecipe = await saveResponse.json();
    
    // Reset input
    scrapeUrl.value = '';
    
    // Refresh list
    await loadRecipes();
    
    // Show recipe in Fullscreen
    await viewRecipe(savedRecipe.id);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

// Polls an import job and shows its current step until the recipe is ready
async function waitForImportJob(jobId) {
  const startedAt = Date.now();
  while (true) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const res = await apiFetch(`/api/recipes/import-jobs/${encodeURIComponent(jobId)}`);
    const job = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(job.error || "Der Import-Status konnte nicht abgefragt werden.");

    const seconds = Math.round((Date.now() - startedAt) / 1000);
    loadingMessage.textContent = `${job.step || 'Wird verarbeitet …'} (${seconds} s)`;
    if (job.step && /schaut sich|heruntergeladen|übertragen/.test(job.step)) {
      loadingTitle.textContent = "Video wird ausgewertet …";
    }

    if (job.status === 'done') return job.result;
    if (job.status === 'error') throw new Error(job.error || "Fehler beim Auslesen des Rezept-Links.");
  }
}

// Direct Text Paste Import Handler
async function handlePasteImport(e) {
  if (e && e.preventDefault) e.preventDefault();
  const text = pasteTextInput.value.trim();
  const source = pasteSourceInput ? pasteSourceInput.value.trim() : "";
  if (!text) {
    showToast("Bitte füge zuerst einen Rezepttext in das Textfeld ein.", 'info');
    return;
  }
  
  loadingTitle.textContent = "Rezepttext wird analysiert...";
  loadingMessage.textContent = "Unser KI-Küchenchef strukturiert den Text, erkennt Zutaten und Zubereitungsschritte und berechnet die Nährwerte.";
  loadingOverlay.classList.remove('hidden');
  
  try {
    const parseResponse = await apiFetch('/api/recipes/parse-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source })
    });
    
    if (!parseResponse.ok) {
      const err = await parseResponse.json();
      throw new Error(err.error || "Fehler beim Analysieren des Rezepts.");
    }
    
    const parsedRecipe = await parseResponse.json();
    
    // Save parsed recipe
    const saveResponse = await apiFetch('/api/recipes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsedRecipe)
    });
    
    if (saveResponse.status === 409) {
      const err = await saveResponse.json();
      showToast(`Dieses Rezept existiert bereits als "${err.title}"!\nDu wirst nun dorthin weitergeleitet.`, 'info');
      pasteTextInput.value = '';
      if (pasteSourceInput) pasteSourceInput.value = '';
      await loadRecipes();
      await viewRecipe(err.id);
      return;
    }
    
    if (!saveResponse.ok) {
      throw new Error("Fehler beim Speichern des Rezepts.");
    }
    
    const savedRecipe = await saveResponse.json();
    pasteTextInput.value = '';
    if (pasteSourceInput) pasteSourceInput.value = '';
    await loadRecipes();
    await viewRecipe(savedRecipe.id);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

// View Recipe (Details View)
// View to return to from the recipe detail page ('pantry' or a category/dashboard)
let recipeReturnView = null;

async function viewRecipe(id) {
  if (currentView !== 'recipe') {
    recipeReturnView = currentView;
  }
  try {
    const response = await apiFetch(`/api/recipes/${id}`);
    if (!response.ok) {
      showToast("Dieses Rezept existiert nicht mehr.", 'error');
      return;
    }
    const recipe = await response.json();

    activeRecipe = recipe;
    currentServings = recipe.servings > 0 ? recipe.servings : 1;
    
    // Navigate to Fullscreen Detail View
    navigateTo('recipe');
    
    // Set Hero details
    detailTitle.textContent = recipe.title;
    
    const hasImage = recipe.image_url && recipe.image_url.trim() !== '';
    const heroEl = document.getElementById('recipe-image-hero');
    if (hasImage) {
      detailImage.src = recipe.image_url;
      detailImage.alt = `Foto: ${recipe.title}`;
      detailImage.style.display = 'block';
      heroEl.classList.remove('no-image');
    } else {
      detailImage.src = '';
      detailImage.style.display = 'none';
      heroEl.classList.add('no-image');
    }
    
    // Category Badge
    const effectiveCategory = getEffectiveCategory(recipe);
    detailCategoryBadge.textContent = effectiveCategory;
    detailCategoryBadge.style.backgroundColor = getCategoryColor(effectiveCategory);
    detailCategoryBadge.style.color = getReadableTextColor(getCategoryColor(effectiveCategory));

    // Edit Category selector
    recipeCategorySelect.value = effectiveCategory;
    
    // Source URL / Origin display
    if (recipe.source_url && recipe.source_url.trim() !== '') {
      const src = recipe.source_url.trim();
      const isHttp = /^https?:\/\//i.test(src);
      const isWww = /^www\./i.test(src);

      if (isHttp || isWww) {
        const fullHref = isWww ? `https://${src}` : src;
        let hostname = "";
        try {
          hostname = new URL(fullHref).hostname.replace(/^www\./, '');
        } catch (e) {
          hostname = "Originalrezept";
        }
        sourceLinkContainer.innerHTML = `
          <a id="detail-source-link" href="${escapeHtml(fullHref)}" target="_blank" rel="noopener noreferrer" class="source-link" title="${escapeHtml(fullHref)}">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Quelle: ${escapeHtml(hostname)}
          </a>
        `;
      } else {
        sourceLinkContainer.innerHTML = `
          <div class="source-badge" style="display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.5rem 1rem; background: var(--bg-card); border: 1px solid var(--border-color); border-radius: 8px; font-size: 0.9rem; color: var(--text-secondary);">
            <i class="fa-solid fa-book-bookmark" style="color: var(--primary);"></i>
            <span>Quelle: <strong style="color: var(--text-primary); font-weight: 600;">${escapeHtml(src)}</strong></span>
          </div>
        `;
      }
      sourceLinkContainer.classList.remove('hidden');
    } else {
      sourceLinkContainer.classList.add('hidden');
      sourceLinkContainer.innerHTML = '';
    }
    
    servingsDisplay.textContent = currentServings;
    
    // Render notes if present
    if (recipe.notes && recipe.notes.trim() !== '') {
      detailNotesText.textContent = recipe.notes;
      detailNotesSection.classList.remove('hidden');
    } else {
      detailNotesText.textContent = '';
      detailNotesSection.classList.add('hidden');
    }

    // Render Favorite and Cooked Status UI
    updateDetailFavoriteUI(recipe.is_favorite);
    updateDetailStatusUI(recipe.cooked_status || 'new');

    // Render content
    renderIngredients();
    renderInstructions(recipe.instructions);
    updateNutritionUI();
    
  } catch (error) {
    console.error("Failed to load recipe details:", error);
  }
}

// Detail View Favorite & Cooked Status Handlers
function updateDetailFavoriteUI(isFav) {
  const isFavorite = !!isFav;
  if (detailFavoriteBadge) {
    detailFavoriteBadge.classList.toggle('hidden', !isFavorite);
  }
  if (btnDetailToggleFav) {
    btnDetailToggleFav.classList.toggle('is-favorite', isFavorite);
    btnDetailToggleFav.innerHTML = `
      <i class="fa-${isFavorite ? 'solid' : 'regular'} fa-star"></i>
      <span>${isFavorite ? 'Klassiker' : 'Als Favorit'}</span>
    `;
    btnDetailToggleFav.title = isFavorite ? 'Favorit / Klassiker entfernen' : 'Als Klassiker / Favorit markieren';
  }
}

function updateDetailStatusUI(status) {
  const isCooked = status === 'cooked';
  if (detailStatusPill) {
    detailStatusPill.className = `badge-tag badge-status ${isCooked ? 'status-cooked' : 'status-new'}`;
    detailStatusPill.innerHTML = isCooked 
      ? '<i class="fa-solid fa-check"></i> Schon gekocht' 
      : '<i class="fa-solid fa-wand-magic-sparkles"></i> Neu & ungekocht';
  }
  if (btnDetailToggleStatus) {
    btnDetailToggleStatus.className = `btn-hero-action btn-hero-status ${isCooked ? 'status-cooked' : 'status-new'}`;
    btnDetailToggleStatus.innerHTML = isCooked
      ? '<i class="fa-solid fa-check"></i> <span>Schon gekocht</span>'
      : '<i class="fa-solid fa-wand-magic-sparkles"></i> <span>Neu & ungekocht</span>';
    btnDetailToggleStatus.title = isCooked 
      ? 'Klick um als Neu & ungekocht zu markieren' 
      : 'Klick um als Schon gekocht zu markieren';
  }
}

async function handleDetailToggleFav() {
  if (!activeRecipe) return;
  try {
    const res = await apiFetch(`/api/recipes/${activeRecipe.id}/toggle-favorite`, {
      method: 'PATCH'
    });
    if (!res.ok) throw new Error("Fehler beim Aktualisieren");
    const data = await res.json();
    activeRecipe.is_favorite = data.is_favorite;

    // Update in cached lists
    const r = recipes.find(item => item.id === activeRecipe.id);
    if (r) r.is_favorite = data.is_favorite;
    const rRaw = currentRawRecipeList.find(item => item.id === activeRecipe.id);
    if (rRaw) rRaw.is_favorite = data.is_favorite;

    updateDetailFavoriteUI(data.is_favorite);
  } catch (err) {
    showToast("Fehler beim Ändern des Favoriten-Status: " + err.message, 'error');
  }
}

async function handleDetailToggleStatus() {
  if (!activeRecipe) return;
  const nextStatus = activeRecipe.cooked_status === 'cooked' ? 'new' : 'cooked';
  try {
    const res = await apiFetch(`/api/recipes/${activeRecipe.id}/cooked-status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cooked_status: nextStatus })
    });
    if (!res.ok) throw new Error("Fehler beim Aktualisieren");
    const data = await res.json();
    activeRecipe.cooked_status = data.cooked_status;

    // Update in cached lists
    const r = recipes.find(item => item.id === activeRecipe.id);
    if (r) r.cooked_status = data.cooked_status;
    const rRaw = currentRawRecipeList.find(item => item.id === activeRecipe.id);
    if (rRaw) rRaw.cooked_status = data.cooked_status;

    updateDetailStatusUI(data.cooked_status);
  } catch (err) {
    showToast("Fehler beim Ändern des Koch-Status: " + err.message, 'error');
  }
}

function getCategoryColor(cat) {
  if (categoriesMap[cat]?.color) {
    return categoriesMap[cat].color;
  }
  switch(cat) {
    case 'Vorspeise': return 'var(--primary)';
    case 'Hauptspeise': return '#f97316';
    case 'Nachspeise': return 'var(--fat-color)';
    case 'Backen süß': return '#ec4899';
    case 'Backen herzhaft': return '#d97706';
    case 'Snacks': return 'var(--secondary)';
    case 'Baby-Rezepte': return '#06b6d4';
    case 'Suppen & Eintöpfe': return '#eab308';
    default: return 'var(--primary)';
  }
}

// Adjust servings
function adjustServings(delta) {
  if (!activeRecipe) return;
  const newServings = currentServings + delta;
  if (newServings < 1) return;
  
  currentServings = newServings;
  servingsDisplay.textContent = currentServings;
  
  renderIngredients();
  updateNutritionUI();
}

// Scale factor between the displayed and the original servings
function getServingsScaleFactor() {
  const originalServings = activeRecipe && activeRecipe.servings > 0 ? activeRecipe.servings : 1;
  return currentServings / originalServings;
}

// "250 g", "½ TL", "Prise" – quantity scaled to the current servings
function formatScaledIngredientAmount(ing) {
  const unit = ing.unit || '';
  if (ing.quantity === null || ing.quantity === undefined || ing.quantity === '') return unit;
  const qty = formatQuantity(Number(ing.quantity) * getServingsScaleFactor(), unit);
  return `${qty} ${unit}`.trim();
}

function renderIngredients() {
  if (!activeRecipe || !Array.isArray(activeRecipe.ingredients)) return;

  ingredientsList.innerHTML = activeRecipe.ingredients.map(ing => `
      <li>
        <span class="ingredient-quantity">${escapeHtml(formatScaledIngredientAmount(ing))}</span>
        <span class="ingredient-name-text">${escapeHtml(ing.name)}</span>
      </li>
    `).join('');
}

function renderInstructions(instructions) {
  if (!Array.isArray(instructions) || instructions.length === 0) {
    instructionsList.innerHTML = '<li>Keine Zubereitungsschritte angegeben.</li>';
    return;
  }
  instructionsList.innerHTML = instructions.map(step => `<li>${escapeHtml(step)}</li>`).join('');
}

// "12,5" – German decimal comma with one decimal place
function formatDecimal(value) {
  return Number(value || 0).toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Update nutrition display (both per-portion and total scaled)
function updateNutritionUI() {
  if (!activeRecipe) return;
  
  const caloriesPerPortion = activeRecipe.calories || 0;
  const proteinPerPortion = activeRecipe.protein || 0;
  const carbsPerPortion = activeRecipe.carbs || 0;
  const fatPerPortion = activeRecipe.fat || 0;
  
  // Show per-portion values
  nutrCalories.textContent = caloriesPerPortion;
  nutrProtein.textContent = formatDecimal(proteinPerPortion);
  nutrCarbs.textContent = formatDecimal(carbsPerPortion);
  nutrFat.textContent = formatDecimal(fatPerPortion);
  
  // Macro Distribution Percentages
  const pKcal = proteinPerPortion * 4;
  const cKcal = carbsPerPortion * 4;
  const fKcal = fatPerPortion * 9;
  const totalKcal = pKcal + cKcal + fKcal;
  
  let pPct = 0;
  let cPct = 0;
  let fPct = 0;
  
  if (totalKcal > 0) {
    pPct = Math.round((pKcal / totalKcal) * 100);
    cPct = Math.round((cKcal / totalKcal) * 100);
    fPct = 100 - pPct - cPct; // sum to 100%
  }
  
  macroPctProtein.textContent = pPct;
  macroPctCarbs.textContent = cPct;
  macroPctFat.textContent = fPct;
  
  macroBarProtein.style.width = `${pPct}%`;
  macroBarCarbs.style.width = `${cPct}%`;
  macroBarFat.style.width = `${fPct}%`;
  
  // Update total scaled nutrition text
  const totalCalories = caloriesPerPortion * currentServings;
  const totalProtein = proteinPerPortion * currentServings;
  const totalCarbs = carbsPerPortion * currentServings;
  const totalFat = fatPerPortion * currentServings;
  
  totalNutritionSummary.textContent = `Gesamtwerte für ${currentServings} Portionen: ${totalCalories} kcal | P: ${totalProtein.toFixed(0)}g | K: ${totalCarbs.toFixed(0)}g | F: ${totalFat.toFixed(0)}g`;
}

// Delete Recipe
async function handleDeleteRecipe() {
  console.log("handleDeleteRecipe called. activeRecipe:", activeRecipe);
  if (!activeRecipe) {
    showToast("Fehler: Kein aktives Rezept ausgewählt!", 'error');
    return;
  }
  
  const confirmDelete = confirm(`Möchtest du das Rezept "${activeRecipe.title}" wirklich löschen?`);
  if (!confirmDelete) return;
  
  try {
    const response = await apiFetch(`/api/recipes/${activeRecipe.id}`, {
      method: 'DELETE'
    });
    
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || "Fehler beim Löschen des Rezepts.");
    }
    
    // Jump back to the active category folder list or dashboard
    if (activeCategory) {
      openCategory(activeCategory);
    } else {
      navigateTo('dashboard');
    }
    
    loadRecipes();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// Edit Category Selector Handler
async function handleCategoryChange() {
  if (!activeRecipe) return;
  
  const newCategory = recipeCategorySelect.value;
  const updatedRecipe = {
    ...activeRecipe,
    category: newCategory
  };
  
  try {
    const response = await apiFetch(`/api/recipes/${activeRecipe.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedRecipe)
    });
    
    if (!response.ok) {
      throw new Error("Kategorie konnte nicht geändert werden.");
    }
    
    const saved = await response.json();
    activeRecipe = saved;
    
    // Update badge visually
    detailCategoryBadge.textContent = saved.category;
    detailCategoryBadge.style.backgroundColor = getCategoryColor(saved.category);
    detailCategoryBadge.style.color = getReadableTextColor(getCategoryColor(saved.category));
    
    // Reload recipes lists in background
    loadRecipes();
  } catch (error) {
    showToast(error.message, 'error');
  }
}


// Edit Recipe Action Handler
function handleEditRecipe() {
  if (!activeRecipe) return;
  
  // Set edit ID
  editModeActiveRecipeId = activeRecipe.id;
  
  // Fill inputs
  manualTitle.value = activeRecipe.title || "";
  manualCategory.value = getEffectiveCategory(activeRecipe);
  manualServings.value = activeRecipe.servings || 4;
  if (manualCookedStatus) manualCookedStatus.value = activeRecipe.cooked_status || "new";
  if (manualIsFavorite) manualIsFavorite.checked = !!activeRecipe.is_favorite;
  if (manualSource) manualSource.value = activeRecipe.source_url || "";
  manualImageUrl.value = activeRecipe.image_url || "";
  
  manualCalories.value = activeRecipe.calories || "";
  manualProtein.value = activeRecipe.protein || "";
  manualCarbs.value = activeRecipe.carbs || "";
  manualFat.value = activeRecipe.fat || "";
  if (manualNotes) manualNotes.value = activeRecipe.notes || "";
  
  // Format ingredients array back to text list
  if (Array.isArray(activeRecipe.ingredients)) {
    manualIngredients.value = activeRecipe.ingredients.map(ing => {
      const qty = ing.quantity !== null && ing.quantity !== undefined ? ing.quantity : "";
      const unit = ing.unit ? ing.unit : "";
      const name = ing.name ? ing.name : "";
      return `${qty}${qty && unit ? ' ' : ''}${unit}${(qty || unit) && name ? ' ' : ''}${name}`.trim();
    }).join('\n');
  } else {
    manualIngredients.value = "";
  }
  
  // Format instructions array back to text list
  if (Array.isArray(activeRecipe.instructions)) {
    manualInstructions.value = activeRecipe.instructions.join('\n');
  } else {
    manualInstructions.value = "";
  }
  
  // Image setup
  manualImageUrl.value = activeRecipe.image_url || "";
  if (manualImageFile) manualImageFile.value = "";
  if (activeRecipe.image_url && activeRecipe.image_url.trim() !== '') {
    if (manualImagePreview) manualImagePreview.src = activeRecipe.image_url;
    if (manualImagePreviewContainer) manualImagePreviewContainer.classList.remove('hidden');
  } else {
    if (manualImagePreview) manualImagePreview.src = '';
    if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
  }

  // Update header text
  if (manualViewTitle) {
    manualViewTitle.textContent = `Rezept bearbeiten: ${activeRecipe.title}`;
  }
  
  // Open Manual Edit Screen
  navigateTo('manual');
}

// AI Recipe Image Generator Handler
async function handleGenerateRecipeImageAi() {
  const title = (manualTitle ? manualTitle.value : '').trim();
  const ingredients = (manualIngredients ? manualIngredients.value : '').trim();
  const instructions = (manualInstructions ? manualInstructions.value : '').trim();

  if (!title && !ingredients) {
    showToast("Bitte gib zuerst einen Titel oder Zutaten für das Rezept ein, damit die KI weiß, was sie zubereiten soll.", 'info');
    return;
  }

  loadingTitle.textContent = "KI generiert Rezept-Foto...";
  loadingMessage.textContent = "Unser digitaler Food-Fotograf stylt und rendert ein realistisches Foto basierend auf Titel, Zutaten und Zubereitung.";
  loadingOverlay.classList.remove('hidden');

  try {
    const response = await apiFetch('/api/recipes/generate-image', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, ingredients, instructions })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Fehler bei der Bildgenerierung");
    }

    if (data.imageUrl) {
      if (manualImageUrl) manualImageUrl.value = data.imageUrl;
      if (manualImageFile) manualImageFile.value = '';
      if (manualImagePreview) manualImagePreview.src = data.imageUrl;
      if (manualImagePreviewContainer) manualImagePreviewContainer.classList.remove('hidden');
    }
  } catch (error) {
    console.error("AI Image Generation Error:", error);
    showToast(error.message || "Das KI-Bild konnte nicht generiert werden.", 'error');
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

// Manual / Edit Form Image Upload Handler
async function handleManualImageUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  // Immediate local preview
  const objectUrl = URL.createObjectURL(file);
  if (manualImagePreview) manualImagePreview.src = objectUrl;
  if (manualImagePreviewContainer) manualImagePreviewContainer.classList.remove('hidden');

  const formData = new FormData();
  formData.append('image', file);

  loadingTitle.textContent = "Foto wird hochgeladen...";
  loadingMessage.textContent = "Dein Foto wird optimiert und gespeichert.";
  loadingOverlay.classList.remove('hidden');

  try {
    const response = await apiFetch('/api/recipes/upload-image', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || "Upload fehlgeschlagen.");
    }

    const data = await response.json();
    if (manualImageUrl) manualImageUrl.value = data.imageUrl;
    if (manualImagePreview) manualImagePreview.src = data.imageUrl;
  } catch (error) {
    showToast("Fehler beim Hochladen des Fotos: " + error.message, 'error');
    if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
    if (manualImagePreview) manualImagePreview.src = '';
    if (manualImageUrl) manualImageUrl.value = '';
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

// Quick Photo Upload from Detail View Hero
async function handleDetailPhotoUpload(e) {
  const file = e.target.files[0];
  if (!file || !activeRecipe) return;

  const formData = new FormData();
  formData.append('image', file);

  loadingTitle.textContent = "Foto wird aktualisiert...";
  loadingMessage.textContent = "Das neue Rezeptfoto wird gespeichert.";
  loadingOverlay.classList.remove('hidden');

  try {
    const uploadRes = await apiFetch('/api/recipes/upload-image', {
      method: 'POST',
      body: formData
    });

    if (!uploadRes.ok) {
      const err = await uploadRes.json().catch(() => ({}));
      throw new Error(err.error || "Bild-Upload fehlgeschlagen.");
    }

    const data = await uploadRes.json();

    // Update active recipe in DB
    const updated = {
      ...activeRecipe,
      image_url: data.imageUrl
    };

    const updateRes = await apiFetch(`/api/recipes/${activeRecipe.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });

    if (!updateRes.ok) {
      throw new Error("Rezept konnte nicht aktualisiert werden.");
    }

    const savedRecipe = await updateRes.json();
    activeRecipe = savedRecipe;
    if (detailImage) {
      detailImage.src = savedRecipe.image_url;
      detailImage.style.display = 'block';
    }

    // Refresh recipe list in background
    loadRecipes();
  } catch (err) {
    showToast("Fehler beim Aktualisieren des Fotos: " + err.message, 'error');
  } finally {
    loadingOverlay.classList.add('hidden');
    if (detailImageFileInput) detailImageFileInput.value = '';
  }
}

// Submit Manual Recipe Form Handler
async function handleManualSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();
  
  const title = manualTitle.value.trim();
  const category = manualCategory.value;
  const servings = parseInt(manualServings.value) || 4;
  const imageUrl = manualImageUrl.value.trim();
  const source = manualSource ? manualSource.value.trim() : "";
  
  const calories = parseInt(manualCalories.value) || 0;
  const protein = parseFloat(manualProtein.value) || 0;
  const carbs = parseFloat(manualCarbs.value) || 0;
  const fat = parseFloat(manualFat.value) || 0;
  
  const rawIngredients = manualIngredients.value;
  const rawInstructions = manualInstructions.value;
  const notes = manualNotes ? manualNotes.value.trim() : "";
  const cooked_status = manualCookedStatus ? manualCookedStatus.value : 'new';
  const is_favorite = manualIsFavorite && manualIsFavorite.checked ? 1 : 0;
  
  const parsedIngredients = parseManualIngredients(rawIngredients);
  const parsedInstructions = parseManualInstructions(rawInstructions);
  
  const recipeData = {
    title,
    category,
    servings,
    image_url: imageUrl,
    source_url: source,
    calories,
    protein,
    carbs,
    fat,
    ingredients: parsedIngredients,
    instructions: parsedInstructions,
    notes,
    cooked_status,
    is_favorite
  };
  
  const isEditing = editModeActiveRecipeId !== null;
  loadingTitle.textContent = isEditing ? "Rezept wird aktualisiert..." : "Speichere Rezept...";
  loadingMessage.textContent = isEditing ? "Die Änderungen werden in die Datenbank geschrieben." : "Das Rezept wird manuell eingetragen.";
  loadingOverlay.classList.remove('hidden');
  
  try {
    let response;
    if (isEditing) {
      response = await apiFetch(`/api/recipes/${editModeActiveRecipeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData)
      });
    } else {
      response = await apiFetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recipeData)
      });
    }
    
    if (!isEditing && response.status === 409) {
      const err = await response.json();
      showToast(`Ein Rezept mit dem Titel "${err.title}" existiert bereits!\nBitte wähle einen anderen Titel oder bearbeite das bestehende Rezept.`, 'info');
      return;
    }
    
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || "Fehler beim Speichern des Rezepts.");
    }
    
    const savedRecipe = await response.json();
    
    // Reset Form & Redirect
    editModeActiveRecipeId = null;
    manualRecipeForm.reset();
    if (manualSource) manualSource.value = '';
    if (manualCookedStatus) manualCookedStatus.value = 'new';
    if (manualIsFavorite) manualIsFavorite.checked = false;
    if (manualImagePreviewContainer) manualImagePreviewContainer.classList.add('hidden');
    if (manualImagePreview) manualImagePreview.src = '';
    await loadRecipes();
    await viewRecipe(savedRecipe.id);
  } catch (error) {
    showToast(error.message, 'error');
  } finally {
    loadingOverlay.classList.add('hidden');
  }
}

// Parsing Helpers for Manual Forms
// Units recognised in the manual/edit form (case-insensitive). A unit must be followed by a space,
// so e.g. "2 Dosentomaten" or "1 Lorbeerblatt" stay part of the ingredient name.
const INGREDIENT_UNITS = [
  'g', 'kg', 'mg', 'ml', 'l', 'cl', 'dl', 'cm',
  'el', 'el.', 'tl', 'tl.', 'msp', 'msp.',
  'stk', 'stk.', 'stck', 'stck.', 'stück',
  'prise', 'prisen', 'spritzer', 'tropfen', 'etwas', 'handvoll',
  'pkg', 'pkg.', 'pck', 'pck.', 'päckchen', 'packung', 'packungen',
  'dose', 'dosen', 'glas', 'gläser', 'becher', 'tasse', 'tassen',
  'bund', 'zehe', 'zehen', 'scheibe', 'scheiben', 'zweig', 'zweige',
  'stange', 'stangen', 'blatt', 'blätter', 'würfel', 'kugel', 'kugeln'
];
const INGREDIENT_UNIT_PATTERN = [...INGREDIENT_UNITS]
  .sort((a, b) => b.length - a.length)
  .map(u => u.replace(/\./g, '\\.'))
  .join('|');
const INGREDIENT_LINE_REGEX = new RegExp(`^([\\d.,\\/\\s¼½¾⅓⅔⅛]+)?\\s*(${INGREDIENT_UNIT_PATTERN})?\\s+(.+)$`, 'i');
const UNICODE_FRACTIONS = { '¼': 0.25, '½': 0.5, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

// "2" → 2, "1,5" → 1.5, "1/2" → 0.5, "1 1/2" → 1.5, "1½" → 1.5
function parseQuantityText(text) {
  if (!text) return null;
  let s = text.trim().replace(/,/g, '.');
  Object.entries(UNICODE_FRACTIONS).forEach(([ch, val]) => {
    s = s.split(ch).join(` ${val} `);
  });
  const tokens = s.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return null;
  let total = 0;
  for (const token of tokens) {
    let value;
    if (token.includes('/')) {
      const [num, den] = token.split('/').map(parseFloat);
      value = den ? num / den : NaN;
    } else {
      value = parseFloat(token);
    }
    if (isNaN(value)) return null;
    total += value;
  }
  return total;
}

function parseManualIngredients(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  return lines.map(line => {
    // Match optional number, optional unit, and ingredient name
    const match = line.match(INGREDIENT_LINE_REGEX);
    if (match) {
      const quantity = parseQuantityText(match[1]);
      return {
        quantity: quantity,
        unit: match[2] ? match[2].trim() : null,
        name: match[3].trim()
      };
    } else {
      return {
        quantity: null,
        unit: null,
        name: line
      };
    }
  });
}

function parseManualInstructions(text) {
  return text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
}

// ==========================================================================
// Wochenplaner, Notizen, Kochmodus, Google Keep & Backup (JS Logic)
// ==========================================================================

// 1. Google Keep clipboard export helper for HTTP fallback support
function copyTextToClipboard(text) {
  return new Promise((resolve, reject) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(resolve)
        .catch(reject);
    } else {
      try {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.top = '0';
        textArea.style.left = '0';
        textArea.style.position = 'fixed';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        if (successful) resolve();
        else reject(new Error('Browser-Einschränkung: Kopieren fehlgeschlagen.'));
      } catch (err) {
        reject(err);
      }
    }
  });
}

async function handleExportKeep() {
  if (!activeRecipe) return;
  
  try {
    let listContent = `Einkaufsliste für ${activeRecipe.title} (${currentServings} Portionen)\n\n`;
    
    if (Array.isArray(activeRecipe.ingredients)) {
      activeRecipe.ingredients.forEach(ing => {
        const amount = formatScaledIngredientAmount(ing);
        listContent += `[ ] ${amount ? amount + ' ' : ''}${ing.name}\n`;
      });
    }
    
    // Copy to clipboard with local HTTP fallback support
    await copyTextToClipboard(listContent);
    
    // Alert the user and redirect to Keep
    showToast(`Einkaufsliste wurde in die Zwischenablage kopiert!\n\nGoogle Keep wird jetzt geöffnet. Drücke dort einfach STRG+V (oder CMD+V), um die Liste als neue Notiz einzufügen.`, 'success');
    window.open('https://keep.google.com/', '_blank');
  } catch (err) {
    showToast("Fehler beim Kopieren in die Zwischenablage: " + err.message, 'error');
  }
}

// Plain-text ingredient list (scaled to the current servings) for pasting into an AI chat
async function handleExportAi() {
  if (!activeRecipe) return;
  const ingredients = Array.isArray(activeRecipe.ingredients) ? activeRecipe.ingredients : [];
  if (ingredients.length === 0) {
    showToast('Dieses Rezept hat keine Zutaten.', 'info');
    return;
  }

  const lines = [
    `Rezept: ${activeRecipe.title}`,
    `Portionen: ${currentServings}`,
    '',
    'Zutaten:',
    ...ingredients.map(ing => {
      const amount = formatScaledIngredientAmount(ing);
      return `- ${amount ? amount + ' ' : ''}${ing.name}`;
    })
  ];

  try {
    await copyTextToClipboard(lines.join('\n') + '\n');
    showToast(`Zutaten für ${currentServings} Portionen in die Zwischenablage kopiert.`, 'success');
  } catch (err) {
    showToast('Fehler beim Kopieren in die Zwischenablage: ' + err.message, 'error');
  }
}

// 2. Cooking Mode Handlers
async function handleStartCooking() {
  if (!activeRecipe || !activeRecipe.instructions || activeRecipe.instructions.length === 0) {
    showToast("Dieses Rezept hat keine Zubereitungsschritte.", 'info');
    return;
  }
  
  cookingActiveStepIndex = 0;
  
  // Set UI Details
  if (cookingRecipeTitle) cookingRecipeTitle.textContent = activeRecipe.title;
  if (cookingServingsDisplay) cookingServingsDisplay.textContent = currentServings;
  
  // Render Ingredients Checklist in Side Pane
  renderCookingIngredients();
  
  // Show active step
  updateCookingUI();
  
  // Show overlay
  if (cookingOverlay) {
    rememberFocus();
    cookingOverlay.classList.remove('hidden');
    if (btnCloseCooking) btnCloseCooking.focus();
    // Request Wake Lock to keep screen active
    await requestWakeLock();
  }
}

function handleCloseCooking() {
  if (cookingOverlay) {
    cookingOverlay.classList.add('hidden');
    releaseWakeLock();
    restoreFocus();
  }
}

function handleCookingPrev() {
  if (cookingActiveStepIndex > 0) {
    cookingActiveStepIndex--;
    updateCookingUI();
  }
}

function handleCookingNext() {
  if (activeRecipe && cookingActiveStepIndex < activeRecipe.instructions.length - 1) {
    cookingActiveStepIndex++;
    updateCookingUI();
  } else {
    // Reached last step
    showToast("Guten Appetit! Du hast den letzten Koch-Schritt abgeschlossen.", 'success');
    handleCloseCooking();
  }
}

function updateCookingUI() {
  if (!activeRecipe) return;
  const steps = activeRecipe.instructions;
  const total = steps.length;
  
  if (cookingStepText) {
    cookingStepText.textContent = steps[cookingActiveStepIndex];
  }
  
  if (cookingStepIndicator) {
    cookingStepIndicator.textContent = `Schritt ${cookingActiveStepIndex + 1} von ${total}`;
  }
  
  if (cookingProgressFill) {
    const pct = ((cookingActiveStepIndex + 1) / total) * 100;
    cookingProgressFill.style.width = `${pct}%`;
  }
  
  // Disable/enable prev button
  if (btnCookingPrev) {
    btnCookingPrev.disabled = cookingActiveStepIndex === 0;
  }
  
  // Next button text
  if (btnCookingNext) {
    btnCookingNext.innerHTML = cookingActiveStepIndex === total - 1
      ? 'Fertig <i class="fa-solid fa-check"></i>'
      : 'Weiter <i class="fa-solid fa-arrow-right"></i>';
  }
}

function renderCookingIngredients() {
  if (!activeRecipe || !cookingIngredientsList) return;
  
  cookingIngredientsList.innerHTML = '';
  
  if (Array.isArray(activeRecipe.ingredients)) {
    activeRecipe.ingredients.forEach((ing, index) => {
      const amount = formatScaledIngredientAmount(ing);

      const li = document.createElement('li');
      li.className = 'cooking-ingredient-item';
      li.innerHTML = `
        <input type="checkbox" id="cook-ing-${index}">
        <span><strong>${escapeHtml(amount ? amount + ' ' : '')}</strong>${escapeHtml(ing.name)}</span>
      `;
      
      // Click to toggle checked class
      li.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          const cb = li.querySelector('input[type="checkbox"]');
          cb.checked = !cb.checked;
        }
        li.classList.toggle('checked');
      });
      
      cookingIngredientsList.appendChild(li);
    });
  } else {
    cookingIngredientsList.innerHTML = '<li>Keine Zutaten vorhanden.</li>';
  }
}

// Wake Lock API helpers
async function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      cookingWakeLock = await navigator.wakeLock.request('screen');
      console.log("Wake Lock active! Screen will stay awake.");
      
      // Re-request if page gets hidden and visible again
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }
  } catch (err) {
    console.warn("Wake Lock failed to acquire:", err.message);
  }
}

function releaseWakeLock() {
  if (cookingWakeLock) {
    cookingWakeLock.release();
    cookingWakeLock = null;
    console.log("Wake Lock released. Screen can sleep.");
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
}

async function handleVisibilityChange() {
  if (cookingWakeLock !== null && document.visibilityState === 'visible') {
    await requestWakeLock();
  }
}

// 3. Wochenplaner API & Frontend Logic
async function loadWeeklyPlan() {
  try {
    const response = await apiFetch('/api/weekly-plan');
    weeklyPlan = await response.json();
    renderWeeklyPlan();
  } catch (error) {
    console.error("Failed to load weekly plan:", error);
  }
}

function renderWeeklyPlan() {
  // Clear all slots
  for (let i = 0; i < 7; i++) {
    const slot = document.getElementById(`planner-slot-${i}`);
    if (slot) slot.innerHTML = '';
  }
  
  // Populate slots
  weeklyPlan.forEach(item => {
    const slot = document.getElementById(`planner-slot-${item.day_of_week}`);
    if (!slot) return;
    
    const isCustom = item.custom_text && item.custom_text.trim() !== '';
    const div = document.createElement('div');
    div.className = isCustom ? 'planner-item custom-note' : 'planner-item';
    
    if (isCustom) {
      div.innerHTML = `
        <div class="planner-item-note-icon"><i class="fa-solid fa-note-sticky"></i></div>
        <span class="planner-item-title" title="${escapeHtml(item.custom_text)}">${escapeHtml(item.custom_text)}</span>
        <button class="planner-item-delete" onclick="event.stopPropagation(); deleteWeeklyPlanItem(${item.id})" title="Aus dem Plan entfernen">
          <i class="fa-solid fa-xmark"></i>
        </button>
      `;
      // Click planner note to edit it!
      div.addEventListener('click', (e) => {
        e.stopPropagation();
        const newText = prompt("Notiz bearbeiten:", item.custom_text);
        if (newText !== null && newText.trim() !== '') {
          editWeeklyPlanItemText(item.id, newText.trim());
        }
      });
    } else {
      div.innerHTML = `
        ${item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="">` : `<div class="planner-item-placeholder-icon"><i class="fa-solid fa-bowl-food"></i></div>`}
        <span class="planner-item-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
        <button class="planner-item-delete" onclick="event.stopPropagation(); deleteWeeklyPlanItem(${item.id})" title="Aus dem Plan entfernen">
          <i class="fa-solid fa-xmark"></i>
        </button>
      `;
      // Click planner item to view recipe!
      div.addEventListener('click', () => {
        viewRecipe(item.recipe_id);
      });
    }
    
    slot.appendChild(div);
  });
}

// Drag & Drop weekly planner setup
let draggedRecipeId = null;

function handleRecipeDragStart(event, recipeId) {
  draggedRecipeId = recipeId;
  event.dataTransfer.setData('text/plain', recipeId);
  event.dataTransfer.effectAllowed = 'copyMove';
}

function setupWeeklyPlannerDragAndDrop() {
  const slots = document.querySelectorAll('.day-recipes-slot');
  slots.forEach(slot => {
    slot.addEventListener('dragover', (e) => {
      e.preventDefault();
      slot.classList.add('dragover');
    });
    
    slot.addEventListener('dragleave', () => {
      slot.classList.remove('dragover');
    });
    
    slot.addEventListener('drop', async (e) => {
      e.preventDefault();
      slot.classList.remove('dragover');
      
      const recipeId = e.dataTransfer.getData('text/plain') || draggedRecipeId;
      if (!recipeId) return;
      
      const dayOfWeek = parseInt(slot.parentElement.getAttribute('data-day'));
      await addRecipeToDay(dayOfWeek, recipeId);
    });
  });
}

async function addRecipeToDay(dayOfWeek, recipeId) {
  try {
    const response = await apiFetch('/api/weekly-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day_of_week: dayOfWeek, recipe_id: parseInt(recipeId) })
    });
    
    if (response.ok) {
      await loadWeeklyPlan();
    }
  } catch (error) {
    console.error("Failed to add recipe to planner:", error);
  }
}

async function deleteWeeklyPlanItem(id) {
  try {
    const response = await apiFetch(`/api/weekly-plan/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      await loadWeeklyPlan();
    }
  } catch (error) {
    console.error("Failed to delete planner item:", error);
  }
}

// Floating Schedule Dropdown Menu
function toggleScheduleMenu(event, recipeId) {
  event.stopPropagation();
  
  // Remove any existing schedule menus
  const existing = document.getElementById('active-schedule-menu');
  if (existing) {
    existing.remove();
  }
  
  const menu = document.createElement('div');
  menu.id = 'active-schedule-menu';
  menu.style.position = 'absolute';
  menu.style.left = `${event.clientX + window.scrollX + 10}px`;
  menu.style.top = `${event.clientY + window.scrollY}px`;
  menu.style.zIndex = '2000';
  menu.style.background = 'var(--bg-card)';
  menu.style.border = '1px solid var(--border-color)';
  menu.style.borderRadius = '12px';
  menu.style.boxShadow = '0 10px 25px rgba(0,0,0,0.3)';
  menu.style.padding = '0.6rem';
  menu.style.display = 'flex';
  menu.style.flexDirection = 'column';
  menu.style.gap = '0.3rem';
  menu.style.minWidth = '140px';
  
  const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  days.forEach((day, index) => {
    const btn = document.createElement('button');
    btn.innerHTML = `<i class="fa-regular fa-calendar" style="margin-right: 0.5rem; opacity: 0.7;"></i>${day}`;
    btn.style.background = 'none';
    btn.style.border = 'none';
    btn.style.color = 'var(--text-primary)';
    btn.style.padding = '0.5rem 0.8rem';
    btn.style.textAlign = 'left';
    btn.style.cursor = 'pointer';
    btn.style.borderRadius = '6px';
    btn.style.fontSize = '0.85rem';
    btn.style.fontFamily = 'var(--font-body)';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.width = '100%';
    btn.style.transition = 'background-color 0.2s';
    
    btn.onmouseover = () => btn.style.background = 'var(--accent-glow)';
    btn.onmouseout = () => btn.style.background = 'none';
    btn.onclick = async (e) => {
      e.stopPropagation();
      await addRecipeToDay(index, recipeId);
      menu.remove();
    };
    menu.appendChild(btn);
  });
  
  document.body.appendChild(menu);
  
  // Close menu when clicking anywhere else
  setTimeout(() => {
    const closeMenu = () => {
      menu.remove();
      document.removeEventListener('click', closeMenu);
    };
    document.addEventListener('click', closeMenu);
  }, 0);
}

// Add custom planner note
async function addCustomPlannerNote(dayOfWeek) {
  const days = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
  const text = prompt(`Notiz oder Mahlzeit für ${days[dayOfWeek]} eingeben:`);
  if (text === null || text.trim() === '') return;
  
  try {
    const response = await apiFetch('/api/weekly-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day_of_week: dayOfWeek, custom_text: text.trim() })
    });
    
    if (response.ok) {
      await loadWeeklyPlan();
    }
  } catch (error) {
    console.error("Failed to add custom planner note:", error);
  }
}

// Edit custom planner note text
async function editWeeklyPlanItemText(id, newText) {
  try {
    const response = await apiFetch(`/api/weekly-plan/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ custom_text: newText })
    });
    
    if (response.ok) {
      await loadWeeklyPlan();
    }
  } catch (error) {
    console.error("Failed to edit custom planner note text:", error);
  }
}


// ==========================================================================
// Accessibility helpers
// ==========================================================================

// Element that had focus before a dialog opened, so focus can return to it
let focusBeforeDialog = null;

function rememberFocus() {
  focusBeforeDialog = document.activeElement;
}

function restoreFocus() {
  if (focusBeforeDialog && typeof focusBeforeDialog.focus === 'function' && document.contains(focusBeforeDialog)) {
    focusBeforeDialog.focus();
  }
  focusBeforeDialog = null;
}

// Gives icon-only buttons an accessible name and hides decorative icons from screen readers
function applyA11yAttributes(root) {
  if (!root || !root.querySelectorAll) return;
  root.querySelectorAll('i[class*="fa-"]:not([aria-hidden])').forEach(icon => {
    icon.setAttribute('aria-hidden', 'true');
  });
  root.querySelectorAll('button, a[href]').forEach(el => {
    if (!el.getAttribute('aria-label') && !el.textContent.trim() && el.title) {
      el.setAttribute('aria-label', el.title);
    }
  });
}

function initAccessibility() {
  applyA11yAttributes(document.body);

  // Dynamically rendered content (cards, lists, toasts) gets the same treatment
  const observer = new MutationObserver(mutations => {
    mutations.forEach(m => m.addedNodes.forEach(node => {
      if (node.nodeType === 1) {
        applyA11yAttributes(node.parentElement || node);
      }
    }));
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // Custom elements with role="button" react to Enter and Space like real buttons
  document.addEventListener('keydown', (e) => {
    const target = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && target.matches && target.matches('[role="button"]:not(button):not(a)')) {
      e.preventDefault();
      target.click();
    }

    // Escape closes the topmost open dialog
    if (e.key === 'Escape') {
      if (modalDeleteCategory && !modalDeleteCategory.classList.contains('hidden')) {
        closeDeleteModal();
      } else if (modalCategory && !modalCategory.classList.contains('hidden')) {
        closeCategoryModal();
      } else if (cookingOverlay && !cookingOverlay.classList.contains('hidden')) {
        handleCloseCooking();
      }
    }
  });
}

// Returns black or white, whichever is more readable on the given CSS colour (also resolves var(--x))
function getReadableTextColor(cssColor) {
  try {
    const probe = document.createElement('span');
    probe.style.color = cssColor;
    probe.style.display = 'none';
    document.body.appendChild(probe);
    const rgb = getComputedStyle(probe).color.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
    probe.remove();
    const lin = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const L = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
    // Contrast with white vs. with near-black text
    return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.0603) ? '#ffffff' : '#111827';
  } catch (e) {
    return '#ffffff';
  }
}

// ==========================================================================
// Design switch (Classic / Modern)
// ==========================================================================

function getSavedDesign() {
  try {
    return localStorage.getItem('kochkiste.design') === 'modern' ? 'modern' : 'classic';
  } catch (e) {
    return 'classic';
  }
}

function applyDesign(design) {
  document.body.classList.toggle('design-modern', design === 'modern');
  try {
    localStorage.setItem('kochkiste.design', design);
  } catch (e) {
    // Storage blocked: design still applies for this visit
  }
  document.querySelectorAll('input[name="design-choice"]').forEach(radio => {
    radio.checked = radio.value === design;
  });
}

function initDesignSwitch() {
  applyDesign(getSavedDesign());
  document.querySelectorAll('input[name="design-choice"]').forEach(radio => {
    radio.addEventListener('change', () => {
      if (radio.checked) {
        applyDesign(radio.value);
        showToast(radio.value === 'modern' ? 'Modernes Design aktiviert.' : 'Klassisches Design aktiviert.', 'success');
      }
    });
  });
}


// ==========================================================================
// "Was kann ich kochen?" – find recipes by available food items
// ==========================================================================

let pantryItems = [];
let pantrySearchTimer = null;
let pantrySuggestionsLoaded = false;

function loadPantryItems() {
  try {
    const saved = JSON.parse(localStorage.getItem('kochkiste.pantryItems') || '[]');
    pantryItems = Array.isArray(saved) ? saved.filter(i => typeof i === 'string') : [];
  } catch (e) {
    pantryItems = [];
  }
}

function savePantryItems() {
  try {
    localStorage.setItem('kochkiste.pantryItems', JSON.stringify(pantryItems));
  } catch (e) {
    // Storage blocked: list just isn't remembered
  }
}

function initPantrySearch() {
  const input = document.getElementById('pantry-input');
  const addBtn = document.getElementById('btn-pantry-add');
  const clearBtn = document.getElementById('btn-pantry-clear');
  const staples = document.getElementById('pantry-assume-staples');
  const onlyComplete = document.getElementById('pantry-only-complete');
  if (!input) return;

  loadPantryItems();
  renderPantryChips();

  const addFromInput = () => {
    addPantryItems(input.value);
    input.value = '';
    input.focus();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addFromInput();
    } else if (e.key === 'Backspace' && input.value === '' && pantryItems.length > 0) {
      // Backspace in the empty field removes the last item
      removePantryItem(pantryItems.length - 1);
    }
  });
  // Choosing an autocomplete suggestion adds it directly
  input.addEventListener('change', () => {
    if (input.value.trim()) addFromInput();
  });
  if (addBtn) addBtn.addEventListener('click', addFromInput);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      pantryItems = [];
      savePantryItems();
      renderPantryChips();
      schedulePantrySearch();
      input.focus();
    });
  }
  if (staples) staples.addEventListener('change', schedulePantrySearch);
  if (onlyComplete) onlyComplete.addEventListener('change', schedulePantrySearch);
}

function addPantryItems(text) {
  const newItems = String(text || '')
    .split(/[,;\n]+/)
    .map(i => i.trim())
    .filter(i => i.length > 0 && i.length <= 60);
  let added = 0;
  newItems.forEach(item => {
    if (!pantryItems.some(existing => existing.toLowerCase() === item.toLowerCase())) {
      pantryItems.push(item);
      added++;
    }
  });
  if (added > 0) {
    savePantryItems();
    renderPantryChips();
    schedulePantrySearch();
  }
}

function removePantryItem(index) {
  pantryItems.splice(index, 1);
  savePantryItems();
  renderPantryChips();
  schedulePantrySearch();
}

function renderPantryChips() {
  const list = document.getElementById('pantry-chips');
  const clearBtn = document.getElementById('btn-pantry-clear');
  if (!list) return;
  if (clearBtn) clearBtn.classList.toggle('hidden', pantryItems.length === 0);

  if (pantryItems.length === 0) {
    list.innerHTML = '<li class="pantry-chips-empty">Noch keine Lebensmittel eingetragen.</li>';
    return;
  }
  list.innerHTML = pantryItems.map((item, index) => `
    <li class="pantry-chip">
      <span>${escapeHtml(item)}</span>
      <button type="button" class="pantry-chip-remove" data-index="${index}" aria-label="${escapeHtml(item)} entfernen" title="Entfernen">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </li>
  `).join('');
  list.querySelectorAll('.pantry-chip-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      removePantryItem(Number(btn.dataset.index));
      const input = document.getElementById('pantry-input');
      if (input) input.focus();
    });
  });
}

async function loadPantrySuggestions() {
  if (pantrySuggestionsLoaded) return;
  try {
    const res = await apiFetch('/api/ingredients');
    if (!res.ok) return;
    const names = await res.json();
    const datalist = document.getElementById('pantry-suggestions');
    if (datalist) {
      datalist.innerHTML = names.map(n => `<option value="${escapeHtml(n)}"></option>`).join('');
    }
    pantrySuggestionsLoaded = true;
  } catch (e) {
    // Autocomplete is optional
  }
}

function schedulePantrySearch() {
  clearTimeout(pantrySearchTimer);
  pantrySearchTimer = setTimeout(runPantrySearch, 250);
}

async function runPantrySearch() {
  const summary = document.getElementById('pantry-result-summary');
  const resultsEl = document.getElementById('pantry-results');
  if (!summary || !resultsEl) return;

  if (pantryItems.length === 0) {
    summary.textContent = '';
    resultsEl.innerHTML = `
      <div class="empty-state pantry-empty">
        <i class="fa-solid fa-carrot"></i>
        <p>Trag oben ein, was du im Kühlschrank und Vorrat hast – zum Beispiel „Eier, Zwiebeln, Paprika“.</p>
      </div>`;
    return;
  }

  const assumeStaples = document.getElementById('pantry-assume-staples')?.checked !== false;
  const onlyComplete = !!document.getElementById('pantry-only-complete')?.checked;

  try {
    const res = await apiFetch('/api/recipes/match-ingredients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ingredients: pantryItems, assumeStaples })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Suche fehlgeschlagen.');

    let results = data.results || [];
    const completeCount = results.filter(r => r.missingCount === 0).length;
    if (onlyComplete) results = results.filter(r => r.missingCount === 0);

    if (results.length === 0) {
      summary.textContent = onlyComplete && data.results.length > 0
        ? `Für kein Rezept hast du alle Zutaten. ${data.results.length} Rezept(e) passen teilweise.`
        : 'Keine passenden Rezepte gefunden.';
      resultsEl.innerHTML = `
        <div class="empty-state pantry-empty">
          <i class="fa-solid fa-bowl-food"></i>
          <p>${onlyComplete && data.results.length > 0
            ? 'Entferne den Haken bei „Nur Rezepte, für die ich alles habe“, um Rezepte mit wenigen fehlenden Zutaten zu sehen.'
            : 'Probier es mit weiteren oder allgemeineren Lebensmitteln (z. B. „Käse“ statt „Bergkäse“).'}</p>
        </div>`;
      return;
    }

    summary.textContent = `${results.length} passende${results.length === 1 ? 's Rezept' : ' Rezepte'} gefunden` +
      (completeCount > 0 ? ` – für ${completeCount} hast du alles da.` : '.');
    resultsEl.innerHTML = results.map(renderPantryResult).join('');
  } catch (error) {
    summary.textContent = '';
    resultsEl.innerHTML = '';
    showToast(error.message, 'error');
  }
}

function renderPantryResult(r) {
  const total = r.matchedCount + r.missingCount;
  const percent = Math.round(r.coverage * 100);
  const complete = r.missingCount === 0;
  const statusText = complete
    ? 'Alles da'
    : `Es fehl${r.missingCount === 1 ? 't 1 Zutat' : `en ${r.missingCount} Zutaten`}`;
  const image = r.image_url && r.image_url.trim() !== ''
    ? `<img class="pantry-result-image" src="${escapeHtml(r.image_url)}" alt="">`
    : `<div class="pantry-result-image pantry-result-placeholder"><i class="fa-solid fa-bowl-food"></i></div>`;

  const list = (items, cls) => items.map(name => `<li class="${cls}">${escapeHtml(name)}</li>`).join('');

  return `
    <article class="pantry-result ${complete ? 'is-complete' : ''}" role="button" tabindex="0"
      onclick="viewRecipe(${r.id})" aria-label="${escapeHtml(r.title)}: ${r.matchedCount} von ${total} Zutaten vorhanden. ${statusText}.">
      ${image}
      <div class="pantry-result-body">
        <div class="pantry-result-top">
          <h3 class="pantry-result-title">${escapeHtml(r.title)}</h3>
          <span class="pantry-status ${complete ? 'status-complete' : 'status-missing'}">
            <i class="fa-solid ${complete ? 'fa-circle-check' : 'fa-cart-shopping'}"></i> ${statusText}
          </span>
        </div>
        <div class="pantry-coverage" aria-hidden="true">
          <div class="pantry-coverage-bar"><div class="pantry-coverage-fill" style="width: ${percent}%"></div></div>
          <span class="pantry-coverage-text">${r.matchedCount} von ${total} Zutaten</span>
        </div>
        <div class="pantry-ingredient-groups">
          <div>
            <span class="pantry-group-label">Hast du</span>
            <ul class="pantry-ingredients">${list(r.matched, 'has')}</ul>
          </div>
          ${r.missingCount > 0 ? `
          <div>
            <span class="pantry-group-label">Fehlt noch</span>
            <ul class="pantry-ingredients">${list(r.missing, 'missing')}</ul>
          </div>` : ''}
        </div>
      </div>
    </article>
  `;
}
