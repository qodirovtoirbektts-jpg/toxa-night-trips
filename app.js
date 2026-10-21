// Night Trips Interactive Script
let currentTripName = 'Tromso Aurora';
let basePrice = 1850;

function selectTrip(name, price) {
  currentTripName = name;
  basePrice = price;
  updateCalculator();
  const planner = document.getElementById('planner');
  if (planner) planner.scrollIntoView({ behavior: 'smooth' });
}

function showToast(msg) {
  const toast = document.getElementById('auroraToast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

document.addEventListener('DOMContentLoaded', () => {
  let selectedNights = 3;
  const nightBtns = document.querySelectorAll('.btn-night-select');
  const hotelSelect = document.getElementById('hotelLevel');
  const chkPhoto = document.getElementById('chkPhoto');
  const chkGear = document.getElementById('chkGear');
  const chkHeli = document.getElementById('chkHeli');

  const sumNights = document.getElementById('sumNights');
  const sumHotel = document.getElementById('sumHotel');
  const sumAddons = document.getElementById('sumAddons');
  const totalCost = document.getElementById('totalTripCost');

  function updateCalculator() {
    let hotelCost = parseInt(hotelSelect.selectedOptions[0].getAttribute('data-cost') || 0);
    let addons = 0;
    if (chkPhoto && chkPhoto.checked) addons += 250;
    if (chkGear && chkGear.checked) addons += 120;
    if (chkHeli && chkHeli.checked) addons += 600;

    let nightsMultiplier = selectedNights === 3 ? 1 : selectedNights === 5 ? 1.5 : 2.0;
    let finalTotal = Math.round(basePrice * nightsMultiplier + hotelCost + addons);

    if (sumNights) sumNights.textContent = selectedNights + ' Kecha';
    if (sumHotel) sumHotel.textContent = hotelSelect.selectedOptions[0].text.split('(')[0].trim();
    if (sumAddons) sumAddons.textContent = '$' + addons;
    if (totalCost) totalCost.textContent = '$' + finalTotal.toLocaleString();
  }

  nightBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      nightBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedNights = parseInt(btn.getAttribute('data-nights'));
      updateCalculator();
    });
  });

  if (hotelSelect) hotelSelect.addEventListener('change', updateCalculator);
  if (chkPhoto) chkPhoto.addEventListener('change', updateCalculator);
  if (chkGear) chkGear.addEventListener('change', updateCalculator);
  if (chkHeli) chkHeli.addEventListener('change', updateCalculator);

  const btnConfirm = document.getElementById('btnConfirmBooking');
  if (btnConfirm) {
    btnConfirm.addEventListener('click', () => {
      showToast('Tabriklaymiz! ' + currentTripName + ' safari uchun buyurtmangiz muvaffaqiyatli qabul qilindi.');
    });
  }

  const btnQuickSearch = document.getElementById('btnQuickSearch');
  if (btnQuickSearch) {
    btnQuickSearch.addEventListener('click', () => {
      showToast('Siz tanlagan sanalar bo\'yicha 3 ta erkin joy mavjud!');
      const el = document.getElementById('expeditions');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  }

  const btnBook = document.getElementById('btnBookNow');
  if (btnBook) {
    btnBook.addEventListener('click', () => {
      const el = document.getElementById('planner');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    });
  }

  updateCalculator();
});