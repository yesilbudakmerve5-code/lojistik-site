const listingsData = [
  {
    fromCountry: "Türkiye",
    fromCity: "Diyarbakır",
    toCountry: "Türkiye",
    toCity: "İstanbul",
    type: "Yük İlanı",
    vehicle: "Frigorifik Tır",
    tonnage: 22,
    price: 35000,
    company: "Mezopotamya Lojistik",
    date: "2026-05-12"
  },
  {
    fromCountry: "Türkiye",
    fromCity: "Mardin",
    toCountry: "Türkiye",
    toCity: "Ankara",
    type: "Tır İlanı",
    vehicle: "Tenteli Tır",
    tonnage: 24,
    price: 28000,
    company: "Güneydoğu Nakliyat",
    date: "2026-05-10"
  },
  {
    fromCountry: "Türkiye",
    fromCity: "Gaziantep",
    toCountry: "Almanya",
    toCity: "Berlin",
    type: "Şirket İlanı",
    vehicle: "Konteyner",
    tonnage: 26,
    price: 85000,
    company: "Global Freight A.Ş.",
    date: "2026-05-18"
  }
];

let favoriteCount = 0;
let map;
let pickupMarker = null;
let deliveryMarker = null;
let myLocationMarker = null;
let routeLine = null;
let mapMode = "pickup";

const countriesAndCities = {
  "Türkiye": ["İstanbul", "Ankara", "İzmir", "Diyarbakır", "Mardin", "Gaziantep", "Şanlıurfa", "Bursa"],
  "Almanya": ["Berlin", "Hamburg", "Münih", "Köln", "Frankfurt"],
  "Fransa": ["Paris", "Lyon", "Marsilya", "Nice"],
  "İtalya": ["Roma", "Milano", "Napoli", "Torino"],
  "İspanya": ["Madrid", "Barselona", "Valensiya", "Sevilla"],
  "Hollanda": ["Amsterdam", "Rotterdam", "Lahey", "Utrecht"],
  "Belçika": ["Brüksel", "Anvers", "Gent"],
  "Bulgaristan": ["Sofya", "Filibe", "Varna"],
  "Gürcistan": ["Tiflis", "Batum", "Kutaisi"],
  "Azerbaycan": ["Bakü", "Gence", "Sumgayıt"],
  "Irak": ["Bağdat", "Erbil", "Musul", "Basra"],
  "İran": ["Tahran", "Tebriz", "İsfahan", "Meşhed"],
  "Suriye": ["Şam", "Halep", "Lazkiye"],
  "Rusya": ["Moskova", "St. Petersburg", "Kazan"],
  "Amerika Birleşik Devletleri": ["New York", "Los Angeles", "Chicago", "Houston"]
};

function loadCountries() {
  const countrySelects = [
    document.getElementById("fromCountry"),
    document.getElementById("toCountry")
  ];

  Object.keys(countriesAndCities).forEach(country => {
    countrySelects.forEach(select => {
      const option = document.createElement("option");
      option.value = country;
      option.textContent = country;
      select.appendChild(option);
    });
  });
}

function loadCities(countrySelectId, citySelectId) {
  const country = document.getElementById(countrySelectId).value;
  const citySelect = document.getElementById(citySelectId);

  citySelect.innerHTML = "<option value=''>Şehir Seç</option>";

  if (!country || !countriesAndCities[country]) return;

  countriesAndCities[country].forEach(city => {
    const option = document.createElement("option");
    option.value = city;
    option.textContent = city;
    citySelect.appendChild(option);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  loadCountries();
  renderListings(listingsData);
  initMap();

  document.getElementById("fromCountry").addEventListener("change", () => {
    loadCities("fromCountry", "fromCity");
  });

  document.getElementById("toCountry").addEventListener("change", () => {
    loadCities("toCountry", "toCity");
  });
});

function renderListings(listings) {
  const container = document.getElementById("listings");
  container.innerHTML = "";

  if (listings.length === 0) {
    container.innerHTML = "<p>Bu filtrelere uygun ilan bulunamadı.</p>";
    return;
  }

  listings.forEach((item) => {
    container.innerHTML += `
      <div class="listing-card">
        <div class="top">
          <h3>${item.fromCity}, ${item.fromCountry} → ${item.toCity}, ${item.toCountry}</h3>
          <span class="verified">Doğrulanmış</span>
        </div>

        <div class="listing-details">
          <p><b>Firma:</b> ${item.company}</p>
          <p><b>Tür:</b> ${item.type}</p>
          <p><b>Araç:</b> ${item.vehicle}</p>
          <p><b>Tonaj:</b> ${item.tonnage} Ton</p>
          <p><b>Çıkış Tarihi:</b> ${item.date}</p>
          <p><b>Güven:</b> Evrak doğrulandı</p>
        </div>

        <div class="price">${item.price.toLocaleString("tr-TR")} TL</div>

        <div class="actions">
          <button onclick="sendOffer('${item.company}')">Teklif Ver</button>
          <button onclick="openChat('${item.company}')">Sohbet Et</button>
          <button onclick="addFavorite()">Favorilere Ekle</button>
        </div>
      </div>
    `;
  });
}

function filterListings() {
  const fromCountry = document.getElementById("fromCountry").value;
  const fromCity = document.getElementById("fromCity").value;
  const toCountry = document.getElementById("toCountry").value;
  const toCity = document.getElementById("toCity").value;
  const vehicle = document.getElementById("vehicleType").value;
  const maxPrice = document.getElementById("maxPrice").value;

  const filtered = listingsData.filter(item => {
    return (
      (!fromCountry || item.fromCountry === fromCountry) &&
      (!fromCity || item.fromCity === fromCity) &&
      (!toCountry || item.toCountry === toCountry) &&
      (!toCity || item.toCity === toCity) &&
      (!vehicle || item.vehicle === vehicle) &&
      (!maxPrice || item.price <= Number(maxPrice))
    );
  });

  renderListings(filtered);
}

function resetFilters() {
  document.getElementById("fromCountry").value = "";
  document.getElementById("fromCity").innerHTML = "<option value=''>Önce ülke seç</option>";
  document.getElementById("toCountry").value = "";
  document.getElementById("toCity").innerHTML = "<option value=''>Önce ülke seç</option>";
  document.getElementById("vehicleType").value = "";
  document.getElementById("maxPrice").value = "";

  renderListings(listingsData);
}

function sendOffer(company) {
  const offer = prompt(`${company} için teklif tutarınızı girin:`);

  if (offer && Number(offer) > 0) {
    document.getElementById("lastOffer").textContent = `${company}: ${Number(offer).toLocaleString("tr-TR")} TL`;
    alert("Teklifiniz gönderildi.");
  }
}

function openChat(company) {
  scrollToSection("sohbet");
  alert(`${company} ile sohbet başlatıldı.`);
}

function addFavorite() {
  favoriteCount++;
  document.getElementById("favCount").textContent = `${favoriteCount} ilan`;
}

function scrollToSection(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
}

/* Giriş / Kayıt */
function openAuth(type) {
  document.getElementById("authModal").style.display = "flex";
  switchAuth(type);
}

function closeAuth() {
  document.getElementById("authModal").style.display = "none";
}

function switchAuth(type) {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");

  if (type === "login") {
    loginForm.classList.remove("hidden");
    registerForm.classList.add("hidden");
    loginTab.classList.add("active");
    registerTab.classList.remove("active");
  } else {
    registerForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
    registerTab.classList.add("active");
    loginTab.classList.remove("active");
  }
}

/* Harita */
function initMap() {
  map = L.map("map").setView([39.0, 35.0], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "© OpenStreetMap"
  }).addTo(map);

  map.on("click", function (e) {
    if (mapMode === "pickup") {
      if (pickupMarker) map.removeLayer(pickupMarker);

      pickupMarker = L.marker(e.latlng).addTo(map)
        .bindPopup("Yükleme Noktası")
        .openPopup();

      document.getElementById("pickupText").textContent =
        `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
    }

    if (mapMode === "delivery") {
      if (deliveryMarker) map.removeLayer(deliveryMarker);

      deliveryMarker = L.marker(e.latlng).addTo(map)
        .bindPopup("Teslim Noktası")
        .openPopup();

      document.getElementById("deliveryText").textContent =
        `${e.latlng.lat.toFixed(5)}, ${e.latlng.lng.toFixed(5)}`;
    }

    drawRouteLine();
  });
}

function setMapMode(mode) {
  mapMode = mode;

  if (mode === "pickup") {
    alert("Haritada yükün alınacağı noktaya tıkla.");
  }

  if (mode === "delivery") {
    alert("Haritada yükün teslim edileceği noktaya tıkla.");
  }
}

function markMyLocation() {
  if (!navigator.geolocation) {
    alert("Tarayıcınız konum özelliğini desteklemiyor.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    position => {
      const latlng = [
        position.coords.latitude,
        position.coords.longitude
      ];

      if (myLocationMarker) map.removeLayer(myLocationMarker);

      myLocationMarker = L.marker(latlng).addTo(map)
        .bindPopup("Benim Konumum")
        .openPopup();

      map.setView(latlng, 12);
    },
    () => {
      alert("Konum alınamadı. Tarayıcıdan konum izni vermen gerekiyor.");
    }
  );
}

function drawRouteLine() {
  if (routeLine) {
    map.removeLayer(routeLine);
  }

  if (pickupMarker && deliveryMarker) {
    routeLine = L.polyline(
      [pickupMarker.getLatLng(), deliveryMarker.getLatLng()],
      { color: "blue", weight: 4 }
    ).addTo(map);

    map.fitBounds(routeLine.getBounds(), {
      padding: [50, 50]
    });
  }
}

function clearMap() {
  if (pickupMarker) map.removeLayer(pickupMarker);
  if (deliveryMarker) map.removeLayer(deliveryMarker);
  if (myLocationMarker) map.removeLayer(myLocationMarker);
  if (routeLine) map.removeLayer(routeLine);

  pickupMarker = null;
  deliveryMarker = null;
  myLocationMarker = null;
  routeLine = null;

  document.getElementById("pickupText").textContent = "Seçilmedi";
  document.getElementById("deliveryText").textContent = "Seçilmedi";
}