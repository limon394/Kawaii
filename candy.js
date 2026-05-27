const ADMIN_PASSWORD = "kawaii2026";

let db = {
    settings: {
        accountNumber: "Banco Kawaii: 1234 5678 9012"
    },
    menu: [
        { id: 1, name: 'Pastel Oreo', price: 50, img: '4.jpeg' },
        { id: 2, name: 'Muffin Blueberry', price: 50, img: '5.jpeg' },
        { id: 3, name: 'Tarta Frutos Rojos', price: 50, img: '2.jpeg' }
    ],
    carousel: [
        { id: 101, img: "1.jpeg" },
        { id: 102, img: "2.jpeg" },
        { id: 102, img: "3.jpeg" }
    ]
};

let currentMonth = 4;
let currentYear = 2026;
let selectedDay = 15;
let carouselInterval;

function logout() {
    document.getElementById('user-pill').classList.add('hidden');
    document.getElementById('btn-login-header').classList.remove('hidden');
    document.getElementById('btn-admin').classList.add('hidden');
    document.getElementById('user-name').innerText = "";
    showToast("Sesión cerrada 💖");
    showSection('nosotros');
}

function handleAuth() {
    const u = document.getElementById('auth-user').value;
    const p = document.getElementById('auth-pass').value;
    const r = document.getElementById('auth-role').value;

    if(!u){
        return showToast("Escribe tu nombre");
    }

    if(r === "admin" && p !== ADMIN_PASSWORD){
        return showToast("Contraseña incorrecta");
    }

    document.getElementById('user-pill').classList.remove('hidden');
    document.getElementById('user-name').innerText = u;
    document.getElementById('btn-login-header').classList.add('hidden');

    if(r === 'admin'){
        document.getElementById('btn-admin').classList.remove('hidden');
    }

    closeModal();
    showToast(`Bienvenid@ ✨`);
}

function showSection(id) {
    document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
    const target = document.getElementById(id);
    if(target) target.classList.remove('hidden');
    
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active-section'));
    const btn = document.getElementById('btn-' + id); 
    if(btn) btn.classList.add('active-section');
    
    if(id === 'catalogo') renderCatalog();
    if(id === 'admin') { 
        renderAdmin(); 
        renderAdminCarousel(); 
        document.getElementById('admin-acc-number').value = db.settings.accountNumber;
    }
    if(id === 'pedidos') { 
        renderCalendar(); 
        updateProductSelect(); 
        toggleAccountDisplay();
    }
    if(id === 'nosotros') renderCarousel();
}

function redirectToRappi() {
    showToast("Redirigiendo a nuestra tienda en Rappi... 🛵");
    setTimeout(() => {
        window.open("https://www.rappi.com.mx/", "_blank");
    }, 1000);
}

function selectStorePickup() {
    showToast("¡Excelente! Completa los detalles aquí abajo 👇");
    document.getElementById('order-payment').value = 'sucursal';
    toggleAccountDisplay();
}

function toggleAccountDisplay() {
    const method = document.getElementById('order-payment').value;
    const infoBox = document.getElementById('account-info');
    const displayAcc = document.getElementById('display-acc-number');
    const paypalContainer = document.getElementById('paypal-button-container');
    const btnSubmit = document.getElementById('btn-submit-normal');
    
    infoBox.classList.add('hidden');
    paypalContainer.classList.add('hidden');
    btnSubmit.classList.remove('hidden');

    if(method === 'transferencia') {
        displayAcc.innerText = db.settings.accountNumber;
        infoBox.classList.remove('hidden');
    } else if (method === 'tarjeta') {
        paypalContainer.classList.remove('hidden');
        btnSubmit.classList.add('hidden'); 
        initPayPalButton();
    }
}

function updateSettings() {
    const acc = document.getElementById('admin-acc-number').value;
    if(!acc) return showToast("Dinos qué poner en el número de cuenta");
    db.settings.accountNumber = acc;
    saveDB();
    showToast("Número de cuenta actualizado correctamente 🏦");
}

function renderCarousel() {
    const container = document.getElementById('hero-carousel');
    if(carouselInterval) clearInterval(carouselInterval);
    if(!container) return;

    if(db.carousel.length === 0){
        container.innerHTML = `
            <div class="w-full h-full flex items-center justify-center bg-pink-50 text-pink-400 text-xl font-bold">
                Sin imágenes
            </div>
        `;
        return;
    }
    
    container.innerHTML = db.carousel.map((s, i) => `
        <div class="carousel-slide ${i === 0 ? 'active' : ''}">
            <img src="${s.img}" class="carousel-image">
        </div>
    `).join('');
    
    let idx = 0;
    carouselInterval = setInterval(() => {
        const slides = document.querySelectorAll('.carousel-slide');
        if(!slides.length) return;
        slides[idx].classList.remove('active');
        idx = (idx + 1) % slides.length;
        slides[idx].classList.add('active');
    }, 5000);
}

function renderAdminCarousel() {
    const list = document.getElementById('admin-carousel-list');
    list.innerHTML = db.carousel.map(c => `
        <div class="relative group rounded-xl overflow-hidden border border-gray-100 h-24">
            <img src="${c.img}" class="w-full h-full object-cover">
            <button onclick="removeCarouselImage(${c.id})" class="absolute top-1 right-1 bg-white/80 rounded-full w-6 h-6 text-red-500 text-xs font-bold shadow-sm">✕</button>
        </div>
    `).join('');
}

async function addCarouselImage() {
    const fileInput = document.getElementById('admin-c-img');
    if(!fileInput.files[0]) return showToast("Elige una imagen");
    const reader = new FileReader();
    reader.onload = function(e) {
        db.carousel.push({ id: Date.now(), img: e.target.result });
        saveDB();
        renderAdminCarousel();
        fileInput.value = '';
        showToast("¡Imagen agregada!");
    };
    reader.readAsDataURL(fileInput.files[0]);
}

function removeCarouselImage(id) {
    db.carousel = db.carousel.filter(c => c.id !== id);
    saveDB();
    renderAdminCarousel();
}

function renderCatalog() {
    const grid = document.getElementById('catalogo-grid');
    grid.innerHTML = db.menu.map(m => `
        <div class="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-50 group hover:scale-[1.02] transition-transform">
            <img src="${m.img}" class="w-full aspect-square object-cover rounded-3xl mb-4 shadow-sm">
            <h3 class="font-bold text-gray-700">${m.name}</h3>
            <div class="flex justify-between items-center mt-4">
                <span class="text-[#ff748c] font-bold text-lg">$${m.price}</span>
                <button onclick="showSection('pedidos')" class="bg-pink-50 text-[#ff748c] px-5 py-2 rounded-full text-xs font-bold hover:bg-pink-100 transition">Pedir</button>
            </div>
        </div>
    `).join('');
}

function updateProductSelect() {
    const select = document.getElementById('order-product');
    if(select) select.innerHTML = db.menu.map(m => `<option>${m.name} ($${m.price})</option>`).join('');
}

async function addProduct() {
    const name = document.getElementById('admin-p-name').value;
    const price = document.getElementById('admin-p-price').value;
    const fileInput = document.getElementById('admin-p-img');
    if(!name || !price) return showToast("Faltan datos");
    
    if(fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            db.menu.unshift({ id: Date.now(), name, price: parseFloat(price), img: e.target.result });
            saveDB();
            renderAdmin();
            clearAdminInputs();
            showToast("¡Postre añadido!");
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        db.menu.unshift({ id: Date.now(), name, price: parseFloat(price), img: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?w=400' });
        saveDB();
        renderAdmin();
        clearAdminInputs();
        showToast("¡Postre añadido!");
    }
}

function clearAdminInputs() {
    document.getElementById('admin-p-name').value = '';
    document.getElementById('admin-p-price').value = '';
    document.getElementById('admin-p-desc').value = '';
    document.getElementById('admin-p-img').value = '';
}

function renderAdmin() {
    const list = document.getElementById('admin-list');
    list.innerHTML = db.menu.map(m => `
        <div class="flex items-center gap-4 p-3 bg-gray-50 rounded-2xl border border-gray-100">
            <img src="${m.img}" class="w-12 h-12 rounded-xl object-cover">
            <div class="flex-1">
                <p class="font-bold text-gray-700 text-xs">${m.name}</p>
            </div>
            <button onclick="removeProduct(${m.id})" class="text-gray-300 hover:text-red-400 p-2 text-xs">✕</button>
        </div>
    `).join('');
}

function removeProduct(id) {
    db.menu = db.menu.filter(m => m.id !== id);
    saveDB();
    renderAdmin();
}

function renderCalendar() {
    const grid = document.getElementById('calendar-grid');
    const label = document.getElementById('month-label');
    const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    if(label) label.innerText = `${months[currentMonth]} / ${currentYear}`;
    if(grid) {
        grid.innerHTML = '';
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        for(let i=1; i<=daysInMonth; i++) {
            const day = document.createElement('div');
            day.className = `calendar-day ${i === selectedDay ? 'selected' : 'text-gray-400'}`;
            day.innerText = i;
            day.onclick = () => { selectedDay = i; renderCalendar(); };
            grid.appendChild(day);
        }
    }
}

function changeMonth(dir) {
    currentMonth += dir;
    if(currentMonth < 0) { currentMonth=11; currentYear--; }
    if(currentMonth > 11) { currentMonth=0; currentYear++; }
    renderCalendar();
}

function showToast(m) {
    const t = document.createElement('div');
    t.className = 'toast show'; t.innerText = m;
    document.body.appendChild(t);
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3000);
}

function openAuthModal() { document.getElementById('auth-modal').classList.remove('hidden'); }
function closeModal() { document.getElementById('auth-modal').classList.add('hidden'); }

function openTicket(data){
    document.getElementById("t-notes").textContent = data.notes || "Ninguna";
    document.getElementById("ticket-modal").style.display = "flex";

    document.getElementById("t-client").textContent = data.client;
    document.getElementById("t-phone").textContent = data.phone;
    document.getElementById("t-date").textContent = data.date;
    document.getElementById("t-hour").textContent = data.hour;
    document.getElementById("t-payment").textContent = data.payment.toUpperCase();

    document.getElementById("t-sub").textContent = data.subtotal;
    document.getElementById("t-iva").textContent = data.iva;
    document.getElementById("t-total").textContent = data.total;
    document.getElementById("t-cash").textContent = data.total;
    document.getElementById("t-change").textContent = "0";

    const tbody = document.getElementById("ticket-products");
    tbody.innerHTML = "";

    data.products.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td>${p.qty}</td>
                <td>${p.name}</td>
                <td>$${p.price}</td>
                <td>$${p.total}</td>
            </tr>
        `;
    });
}

function closeTicket(){
    document.getElementById("ticket-modal").style.display = "none";
}

function validateForm() {
    const client = document.getElementById('order-name').value;
    const phone = document.getElementById('order-whatsapp').value;
    const hour = document.getElementById('order-time').value;

    if(!client || !phone || !hour){
        showToast("Completa todos los datos obligatorios 💖");
        return false;
    }
    if(!/^\d{10}$/.test(phone)){
        showToast("El WhatsApp debe tener 10 dígitos");
        return false;
    }
    return true;
}

function getOrderDetails() {
    const client = document.getElementById('order-name').value;
    const phone = document.getElementById('order-whatsapp').value;
    const productText = document.getElementById('order-product').value;
    const payment = document.getElementById('order-payment').value;
    const hour = document.getElementById('order-time').value;
    const notes = document.getElementById('order-notes').value;

    const priceMatch = productText.match(/\$(\d+)/);
    const price = priceMatch ? parseFloat(priceMatch[1]) : 0;
    const nameClean = productText.replace(/\(\$\d+\)/, '').trim();

    const subtotal = price;
    const iva = Math.round(subtotal * 0.16);
    const total = subtotal + iva;

    return {
        client, phone, hour, notes, payment,
        date: `${selectedDay}/${currentMonth + 1}/${currentYear}`,
        subtotal, iva, total,
        products: [{ qty: 1, name: nameClean, price: price, total: price }]
    };
}

function clearForm() {
    document.getElementById('order-name').value = "";
    document.getElementById('order-whatsapp').value = "";
    document.getElementById('order-time').value = "";
    document.getElementById('order-notes').value = "";
    if(document.getElementById('order-payment-proof')) document.getElementById('order-payment-proof').value = "";
    if(document.getElementById('order-ref-img')) document.getElementById('order-ref-img').value = "";
}

function submitOrder() {
    if(!validateForm()) return;
    const data = getOrderDetails();
    
    openTicket(data);
    showToast("¡Compra realizada con éxito! 🌸");
    clearForm();
    showSection('nosotros');
}

function initPayPalButton() {
    const container = document.getElementById('paypal-button-container');
    container.innerHTML = ''; 
    
    if(!window.paypal) {
        showToast("Error al cargar SDK de PayPal");
        return;
    }

    paypal.Buttons({
        onClick: function(data, actions) {
            if (!validateForm()) {
                return actions.reject();
            } else {
                return actions.resolve();
            }
        },
        createOrder: function(data, actions) {
            const info = getOrderDetails();
            return actions.order.create({
                purchase_units: [{
                    amount: {
                        currency_code: 'MXN',
                        value: info.total.toString()
                    }
                }]
            });
        },
        onApprove: function(data, actions) {
            return actions.order.capture().then(function(details) {
                showToast("Pago completado con PayPal 💖");
                const orderData = getOrderDetails();
                orderData.payment = "PayPal / Tarjeta";
                openTicket(orderData);
                clearForm();
                showSection('nosotros');
            });
        },
        onError: function(err) {
            showToast("Hubo un error con el pago de PayPal 😿");
        }
    }).render('#paypal-button-container');
}

function saveDB() {
    localStorage.setItem("kawaiiDB", JSON.stringify(db));
}

function loadDB() {
    const saved = localStorage.getItem("kawaiiDB");
    if(saved){
        db = JSON.parse(saved);
    }
}

window.onload = () => { 
    loadDB();
    renderCarousel();
    renderCalendar();
};