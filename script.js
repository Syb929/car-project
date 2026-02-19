console.log("script.js loaded ✅");

// ======= UI elements =======
const grid = document.getElementById("grid");
const status = document.getElementById("status");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const priceRange = document.getElementById("priceRange");
const priceText = document.getElementById("priceText");

// ======= App state =======
let allCars = [];
let filteredCars = [];

// ======= Helpers =======
function normalizeListing(listing, photoUrl) {
  const v = listing.vehicle || {};
  const rl = listing.retailListing || {};

  const year = v.year ?? "";
  const make = v.make ?? "";
  const model = v.model ?? "";
  const trim = v.trim ?? "";

  return {
    id: listing.id || listing.vin || crypto.randomUUID(),
    vin: listing.vin,
    title: `${year} ${make} ${model} ${trim}`.replace(/\s+/g, " ").trim(),
    mileage: rl.mileage != null ? `${rl.mileage.toLocaleString()} mi` : "—",
    type: v.bodyStyle || v.bodyType || "—",
    transmission: v.transmission || "—",
    price: rl.price != null ? Number(rl.price) : 0,
    image:
      photoUrl ||
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=70",
  };
}

// ======= Rendering =======
function renderCars(cars) {
  grid.innerHTML = "";

  if (!cars.length) {
    status.innerHTML = "No cars match your search.";
    return;
  }

  status.innerHTML = `Showing ${cars.length} car(s).`;

  cars.forEach((car) => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img
        src="${car.image}"
        alt="${car.title}"
        loading="lazy"
        referrerpolicy="no-referrer"
        onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=70';"
      />
      <div class="card-body">
        <h3>${car.title}</h3>
        <div class="specs">
          🚗 ${car.mileage}<br/>
          🚙 ${car.type}<br/>
          ⚙️ ${car.transmission}
        </div>
        <div class="price">$${car.price.toLocaleString()}</div>
      </div>
    `;

    grid.appendChild(card);
  });
}

// ======= Filters =======
function applyFilters() {
  const keyword = searchInput.value.trim().toLowerCase();
  const maxPrice = Number(priceRange.value);

  filteredCars = allCars.filter((car) => {
    const matchesKeyword =
      !keyword ||
      car.title.toLowerCase().includes(keyword) ||
      String(car.type).toLowerCase().includes(keyword) ||
      String(car.transmission).toLowerCase().includes(keyword);

    const matchesPrice = car.price <= maxPrice;

    return matchesKeyword && matchesPrice;
  });

  renderCars(filteredCars);
}

// ======= API calls (Proxy server) =======
const API_BASE = "http://localhost:3000";

async function fetchListings() {
  const res = await fetch(`${API_BASE}/api/listings?limit=12&page=1`);
  if (!res.ok) throw new Error(`Listings API error: ${res.status}`);

  const json = await res.json();
  return json.data || json || [];
}

async function fetchFirstPhotoUrl(vin) {
  const res = await fetch(`${API_BASE}/api/photos/${encodeURIComponent(vin)}`);
  if (!res.ok) return null;

  const json = await res.json();
  const photos = json?.data?.retail || json?.data || [];
  return photos.length ? photos[0] : null;
}

async function loadCars() {
  status.innerHTML = "Loading cars...";

  try {
    const listings = await fetchListings();
    const top = listings.slice(0, 6);

    const cars = await Promise.all(
      top.map(async (listing) => {
        const vin = listing.vin;
        const photoUrl = vin ? await fetchFirstPhotoUrl(vin) : null;
        return normalizeListing(listing, photoUrl);
      })
    );

    allCars = cars;
    filteredCars = cars;
    renderCars(allCars);
    applyFilters();
  } catch (err) {
    console.error(err);
    status.innerHTML = `<span class="error">API Error:</span> ${err.message}`;
  }
}

// ======= Events =======
searchBtn.addEventListener("click", applyFilters);

searchInput.addEventListener("keyup", (e) => {
  if (e.key === "Enter") applyFilters();
});

priceRange.addEventListener("input", () => {
  priceText.textContent = `$0 to $${Number(priceRange.value).toLocaleString()}`;
  applyFilters();
});

// ======= Init =======
priceText.textContent = `$0 to $${Number(priceRange.value).toLocaleString()}`;
loadCars();
