const countryInput = document.getElementById('country-input');
const searchBtn = document.getElementById('search-btn');
const spinner = document.getElementById('loading-spinner');
const countryInfo = document.getElementById('country-info');
const borderingCountries = document.getElementById('bordering-countries');
const errorMessage = document.getElementById('error-message');

function showSpinner() {
  spinner.classList.remove('hidden');
}

function hideSpinner() {
  spinner.classList.add('hidden');
}

function clearUI() {
  errorMessage.textContent = '';
  countryInfo.innerHTML = '';
  borderingCountries.innerHTML = '';
}

function showError(msg) {
  errorMessage.textContent = msg;
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

async function searchCountry(countryName) {
  const trimmed = countryName.trim();

  clearUI();

  if (!trimmed) {
    showError('Please enter a country name.');
    return;
  }

  try {
    showSpinner();

    const data = await fetchJSON(`https://restcountries.com/v3.1/name/${encodeURIComponent(trimmed)}`);
    const country = data[0];

    const name = country?.name?.common ?? 'Unknown';
    const capital = (country?.capital && country.capital.length > 0) ? country.capital[0] : 'N/A';
    const population = (typeof country?.population === 'number') ? country.population.toLocaleString() : 'N/A';
    const region = country?.region ?? 'N/A';
    const flag = country?.flags?.svg || country?.flags?.png || '';

    countryInfo.innerHTML = `
      <h2>${name}</h2>
      <p><strong>Capital:</strong> ${capital}</p>
      <p><strong>Population:</strong> ${population}</p>
      <p><strong>Region:</strong> ${region}</p>
      ${flag ? `<img src="${flag}" alt="${name} flag">` : ''}
    `;

    const borders = country?.borders ?? [];

    if (!borders || borders.length === 0) {
      borderingCountries.innerHTML = `<p><strong>Bordering Countries:</strong> None</p>`;
      return;
    }

    borderingCountries.innerHTML = `<h3 style="grid-column: 1 / -1; margin: 0 0 6px;">Bordering Countries</h3>`;

    const neighborPromises = borders.map(code =>
      fetchJSON(`https://restcountries.com/v3.1/alpha/${encodeURIComponent(code)}`)
        .then(arr => arr[0])
    );

    const neighbors = await Promise.all(neighborPromises);

    const neighborCards = neighbors.map(n => {
      const nName = n?.name?.common ?? 'Unknown';
      const nFlag = n?.flags?.svg || n?.flags?.png || '';
      return `
        <div class="border-card">
          ${nFlag ? `<img src="${nFlag}" alt="${nName} flag">` : ''}
          <div>${nName}</div>
        </div>
      `;
    }).join('');

    borderingCountries.innerHTML += neighborCards;

  } catch (error) {
    if (String(error.message).includes('404')) {
      showError('Country not found. Try another name (e.g., "South Africa", "Germany").');
    } else {
      showError('Something went wrong while fetching data. Please check your internet and try again.');
    }
  } finally {
    hideSpinner();
  }
}

searchBtn.addEventListener('click', () => {
  searchCountry(countryInput.value);
});

countryInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    searchCountry(countryInput.value);
  }
});