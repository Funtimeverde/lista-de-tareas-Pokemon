// Elementos del DOM
const pokemonInput = document.getElementById('pokemonInput');
const addBtn = document.getElementById('addBtn');
const pokemonList = document.getElementById('pokemonList');
const emptyState = document.getElementById('emptyState');
const clearBtn = document.getElementById('clearBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const filterButtons = document.querySelectorAll('.filter-btn');
const totalCount = document.getElementById('totalCount');
const capturedCount = document.getElementById('capturedCount');
const pendingCount = document.getElementById('pendingCount');

let pokemons = [];
let currentFilter = 'all';

// Cargar datos del localStorage
function loadPokemons() {
    const saved = localStorage.getItem('pokemons');
    if (saved) {
        pokemons = JSON.parse(saved);
    }
}

// Guardar datos en localStorage
function savePokemons() {
    localStorage.setItem('pokemons', JSON.stringify(pokemons));
}

// Agregar nuevo pokémon
function addPokemon() {
    const name = pokemonInput.value.trim();
    
    if (name === '') {
        alert('Por favor, ingresa el nombre de un Pokémon');
        return;
    }

    // Evitar duplicados
    if (pokemons.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert('Este Pokémon ya está en la lista');
        pokemonInput.value = '';
        return;
    }

    const pokemon = {
        id: Date.now(),
        name: name,
        completed: false,
        createdAt: new Date().toISOString()
    };

    pokemons.unshift(pokemon);
    savePokemons();
    pokemonInput.value = '';
    pokemonInput.focus();
    updateUI();
}

// Eliminar pokémon
function deletePokemon(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este Pokémon?')) {
        pokemons = pokemons.filter(p => p.id !== id);
        savePokemons();
        updateUI();
    }
}

// Toggle completado
function togglePokemon(id) {
    const pokemon = pokemons.find(p => p.id === id);
    if (pokemon) {
        pokemon.completed = !pokemon.completed;
        savePokemons();
        updateUI();
    }
}

// Limpiar completados
function clearCompleted() {
    if (confirm('¿Eliminar todos los Pokémon capturados?')) {
        pokemons = pokemons.filter(p => !p.completed);
        savePokemons();
        updateUI();
    }
}

// Eliminar todo
function deleteAll() {
    if (confirm('¿Estás seguro? Esto eliminará TODOS los Pokémon. ⚠️')) {
        pokemons = [];
        savePokemons();
        updateUI();
    }
}

// Renderizar lista
function renderPokemons() {
    pokemonList.innerHTML = '';

    let filtered = pokemons;

    if (currentFilter === 'captured') {
        filtered = pokemons.filter(p => p.completed);
    } else if (currentFilter === 'pending') {
        filtered = pokemons.filter(p => !p.completed);
    }

    if (filtered.length === 0) {
        emptyState.classList.add('show');
        return;
    }

    emptyState.classList.remove('show');

    filtered.forEach(pokemon => {
        const li = document.createElement('li');
        li.className = `pokemon-item ${pokemon.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${pokemon.completed ? 'checked' : ''}
                onchange="togglePokemon(${pokemon.id})"
            >
            <span class="pokemon-name">${escapeHtml(pokemon.name)}</span>
            <button class="delete-btn" onclick="deletePokemon(${pokemon.id})">Eliminar</button>
        `;
        pokemonList.appendChild(li);
    });
}

// Actualizar estadísticas
function updateStats() {
    const total = pokemons.length;
    const captured = pokemons.filter(p => p.completed).length;
    const pending = total - captured;

    totalCount.textContent = total;
    capturedCount.textContent = captured;
    pendingCount.textContent = pending;
}

// Actualizar UI completa
function updateUI() {
    renderPokemons();
    updateStats();
}

// Escapar HTML para prevenir inyecciones
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Event Listeners
addBtn.addEventListener('click', addPokemon);
clearBtn.addEventListener('click', clearCompleted);
deleteAllBtn.addEventListener('click', deleteAll);

pokemonInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addPokemon();
    }
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        updateUI();
    });
});

// Inicializar
loadPokemons();
updateUI();
pokemonInput.focus();