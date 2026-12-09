
/* ==========================================
   THREADS.
   DIGITAL STORE & ORDER MANAGEMENT
========================================== */


/* ==========================================
   1. PRODUCT DATA
========================================== */

const products = [
    {
        id: 1,
        name: "Classic Oversized T-Shirt",
        category: "Men",
        price: 129000,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        sizes: ["S", "M", "L", "XL"],
        tag: "BEST SELLER"
    },
    {
        id: 2,
        name: "Minimalist Hoodie",
        category: "Men",
        price: 249000,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
        sizes: ["M", "L", "XL"],
        tag: "POPULAR"
    },
    {
        id: 3,
        name: "Basic White Shirt",
        category: "Women",
        price: 159000,
        image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?w=600",
        sizes: ["S", "M", "L"],
        tag: "NEW"
    },
    {
        id: 4,
        name: "Casual Denim Jacket",
        category: "Men",
        price: 329000,
        image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?w=600",
        sizes: ["M", "L", "XL"],
        tag: "TRENDING"
    },
    {
        id: 5,
        name: "Elegant Summer Dress",
        category: "Women",
        price: 279000,
        image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=600",
        sizes: ["S", "M", "L"],
        tag: "NEW"
    },
    {
        id: 6,
        name: "Casual Women's Blouse",
        category: "Women",
        price: 189000,
        image: "https://i5.walmartimages.com/asr/11bb6028-42c9-4c6a-abfd-ad130161e1a2.710c4e4591f731255866d4662dbb9069.jpeg",
        sizes: ["S", "M", "L"],
        tag: "POPULAR"
    },
    {
        id: 7,
        name: "Classic Canvas Bag",
        category: "Accessories",
        price: 99000,
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600",
        sizes: ["All Size"],
        tag: "BEST SELLER"
    },
    {
        id: 8,
        name: "Minimalist Cap",
        category: "Accessories",
        price: 79000,
        image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=600",
        sizes: ["All Size"],
        tag: "NEW"
    }
];

const SHIPPING_COST = 15000;


/* ==========================================
   2. LOCAL STORAGE
========================================== */

function getStorage(key, fallback = []) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Failed to save storage:", error);
        return false;
    }
}

function getCart() {
    return getStorage("threadsCart");
}

function getOrders() {
    return getStorage("threadsOrders");
}


/* ==========================================
   3. HTML ESCAPE
========================================== */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}


/* ==========================================
   4. FORMAT CURRENCY
========================================== */

function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(number) || 0);
}


/* ==========================================
   5. NOTIFICATION / TOAST
========================================== */

function showNotification(message, type = "success") {

    let toast = document.getElementById("toastNotification");

    // Create notification element automatically
    // so no additional HTML is required.
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toastNotification";
        toast.className = "toast-notification";

        document.body.appendChild(toast);
    }

    clearTimeout(window.toastTimer);

    toast.textContent = message;

    toast.className = `toast-notification show ${type}`;

    window.toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


/* ==========================================
   6. CART COUNTER
========================================== */

function updateCartCount() {

    const cart = getCart();

    const totalItems = cart.reduce((total, item) => {
        return total + Number(item.quantity);
    }, 0);

    const counter = document.getElementById("cartCount");

    if (counter) {
        counter.textContent = totalItems;
    }
}


/* ==========================================
   7. PRODUCT IMAGE FALLBACK
========================================== */

function imageFallback() {
    return "https://placehold.co/600x750/e8e2d9/333333.jpg?text=Product+Image";
}


/* ==========================================
   8. PRODUCT CARD
========================================== */

function createProductCard(product) {

    return `
        <article class="product-card">

            <div class="product-image">

                <img
                    src="${escapeHTML(product.image)}"
                    alt="${escapeHTML(product.name)}"
                    loading="lazy"
                    onerror="this.onerror=null; this.src='${imageFallback()}';"
                >

                <span class="product-tag">
                    ${escapeHTML(product.tag)}
                </span>

            </div>

            <div class="product-info">

                <span class="product-category">
                    ${escapeHTML(product.category)}
                </span>

                <h3>${escapeHTML(product.name)}</h3>

                <p class="product-price">
                    ${formatRupiah(product.price)}
                </p>

                <div class="product-actions">

                    <select
                        class="size-select"
                        id="size-${product.id}"
                        aria-label="Pilih ukuran ${escapeHTML(product.name)}"
                    >
                        ${product.sizes.map(size => `
                            <option value="${escapeHTML(size)}">
                                ${escapeHTML(size)}
                            </option>
                        `).join("")}
                    </select>

                    <button
                        class="add-btn"
                        data-id="${product.id}"
                        type="button"
                    >
                        + Add to Bag
                    </button>

                </div>

            </div>

        </article>
    `;
}


/* ==========================================
   9. FEATURED PRODUCTS
========================================== */

function renderFeaturedProducts() {

    const container = document.getElementById("featuredProducts");

    if (!container) return;

    const featured = products.slice(0, 4);

    container.innerHTML = featured
        .map(product => createProductCard(product))
        .join("");
}


/* ==========================================
   10. PRODUCT FILTER & SEARCH
========================================== */

let activeCategory = "All";
let searchKeyword = "";

function renderProducts() {

    const container = document.getElementById("productList");

    if (!container) return;

    let filteredProducts = [...products];

    // Filter category
    if (activeCategory !== "All") {

        filteredProducts = filteredProducts.filter(product =>
            product.category === activeCategory
        );

    }

    // Search product
    if (searchKeyword) {

        filteredProducts = filteredProducts.filter(product => {

            const name = product.name.toLowerCase();
            const category = product.category.toLowerCase();

            return name.includes(searchKeyword) ||
                   category.includes(searchKeyword);

        });

    }

    // Sorting
    const sort = document.getElementById("sortSelect")?.value;

    if (sort === "low") {
        filteredProducts.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        filteredProducts.sort((a, b) => b.price - a.price);
    }

    const total = document.getElementById("productTotal");

    if (total) {
        total.textContent = `${filteredProducts.length} Products`;
    }

    container.innerHTML = filteredProducts.length
        ? filteredProducts.map(createProductCard).join("")
        : `
            <div class="no-products">
                <h3>Product Not Found</h3>
                <p>Try searching with another keyword.</p>
            </div>
        `;
}


/* ==========================================
   11. ADD TO CART
========================================== */

function addToCart(productId, selectedSize) {

    const product = products.find(item => item.id === productId);

    if (!product) {
        showNotification("Produk tidak ditemukan!", "error");
        return;
    }

    let cart = getCart();

    const existingItem = cart.find(item =>
        item.id === productId &&
        item.size === selectedSize
    );

    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({
            id: product.id,
            name: product.name,
            category: product.category,
            price: product.price,
            image: product.image,
            size: selectedSize,
            quantity: 1
        });

    }

    if (!saveStorage("threadsCart", cart)) {
        showNotification("Gagal menyimpan produk ke keranjang!", "error");
        return;
    }

    updateCartCount();

    showNotification(
        `${product.name} berhasil ditambahkan ke keranjang!`
    );
}


/* ==========================================
   12. CALCULATE SUBTOTAL
========================================== */

function calculateSubtotal(cart) {

    return cart.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);
}


/* ==========================================
   13. RENDER SHOPPING CART
========================================== */

function renderCart() {

    const container = document.getElementById("cartItems");

    if (!container) return;

    const cart = getCart();

    const checkoutBtn = document.getElementById("checkoutBtn");

    const subtotalElement = document.getElementById("subtotal");
    const grandTotalElement = document.getElementById("grandTotal");

    if (cart.length === 0) {

        container.innerHTML = `
            <div class="empty-state">

                <h3>Your Bag is Empty</h3>

                <p>
                    Looks like you haven't added anything yet.
                </p>

                <a href="products.html" class="btn btn-dark">
                    Explore Products
                </a>

            </div>
        `;

        if (subtotalElement) {
            subtotalElement.textContent = formatRupiah(0);
        }

        if (grandTotalElement) {
            grandTotalElement.textContent = formatRupiah(0);
        }

        if (checkoutBtn) {
            checkoutBtn.style.display = "none";
        }

        return;
    }

    if (checkoutBtn) {
        checkoutBtn.style.display = "flex";
    }

    container.innerHTML = cart.map(item => `
        <article class="cart-item">

            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
                onerror="this.onerror=null; this.src='${imageFallback()}';"
            >

            <div>

                <h3>${escapeHTML(item.name)}</h3>

                <p>Size: ${escapeHTML(item.size)}</p>

                <p>${formatRupiah(item.price)}</p>

                <div class="quantity-control">

                    <button
                        data-action="decrease"
                        data-id="${item.id}"
                        data-size="${escapeHTML(item.size)}"
                        type="button"
                    >
                        −
                    </button>

                    <span>${item.quantity}</span>

                    <button
                        data-action="increase"
                        data-id="${item.id}"
                        data-size="${escapeHTML(item.size)}"
                        type="button"
                    >
                        +
                    </button>

                </div>

                <button
                    class="remove-btn"
                    data-action="remove"
                    data-id="${item.id}"
                    data-size="${escapeHTML(item.size)}"
                    type="button"
                >
                    Remove Item
                </button>

            </div>

            <div class="cart-item-price">
                ${formatRupiah(item.price * item.quantity)}
            </div>

        </article>
    `).join("");

    const subtotal = calculateSubtotal(cart);

    if (subtotalElement) {
        subtotalElement.textContent = formatRupiah(subtotal);
    }

    if (grandTotalElement) {
        grandTotalElement.textContent =
            formatRupiah(subtotal + SHIPPING_COST);
    }
}


/* ==========================================
   14. UPDATE CART ITEM
========================================== */

function updateCartItem(productId, size, action) {

    let cart = getCart();

    const item = cart.find(product =>
        product.id === productId &&
        product.size === size
    );

    if (!item) return;

    if (action === "increase") {

        item.quantity++;

        showNotification("Jumlah produk berhasil ditambahkan!");

    }

    if (action === "decrease") {

        item.quantity--;

        if (item.quantity <= 0) {

            cart = cart.filter(product =>
                !(product.id === productId && product.size === size)
            );

            showNotification("Produk dihapus dari keranjang!");

        } else {

            showNotification("Jumlah produk berhasil dikurangi!");

        }

    }

    if (action === "remove") {

        cart = cart.filter(product =>
            !(product.id === productId && product.size === size)
        );

        showNotification("Produk berhasil dihapus dari keranjang!");

    }

    saveStorage("threadsCart", cart);

    updateCartCount();

    renderCart();
}


/* ==========================================
   15. CHECKOUT SUMMARY
========================================== */

function renderCheckout() {

    const container = document.getElementById("checkoutItems");

    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        window.location.replace("cart.html");
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="checkout-product">

            <span>
                ${escapeHTML(item.name)}
                (${escapeHTML(item.size)})
                × ${item.quantity}
            </span>

            <span>
                ${formatRupiah(item.price * item.quantity)}
            </span>

        </div>
    `).join("");

    const subtotal = calculateSubtotal(cart);

    const subtotalElement = document.getElementById("checkoutSubtotal");
    const totalElement = document.getElementById("checkoutTotal");

    if (subtotalElement) {
        subtotalElement.textContent = formatRupiah(subtotal);
    }

    if (totalElement) {
        totalElement.textContent =
            formatRupiah(subtotal + SHIPPING_COST);
    }
}


/* ==========================================
   16. CREATE ORDER ID
========================================== */

function generateOrderId() {

    const date = new Date();

    const dateCode =
        date.getFullYear().toString() +
        String(date.getMonth() + 1).padStart(2, "0") +
        String(date.getDate()).padStart(2, "0");

    const randomCode = Math.floor(1000 + Math.random() * 9000);

    return `THR-${dateCode}-${randomCode}`;
}


/* ==========================================
   17. PROCESS CHECKOUT
========================================== */

function processCheckout(event) {

    event.preventDefault();

    const cart = getCart();

    if (cart.length === 0) {
        showNotification("Keranjang belanja masih kosong!", "error");
        return;
    }

    const name = document.getElementById("customerName")?.value.trim() || "";

    const email = document.getElementById("customerEmail")?.value.trim() || "";

    const phone = document.getElementById("customerPhone")?.value.trim() || "";

    const address = document.getElementById("customerAddress")?.value.trim() || "";

    const paymentInput = document.querySelector(
        'input[name="payment"]:checked'
    );

    if (!name || !email || !phone || !address) {
        showNotification("Mohon lengkapi seluruh data pelanggan!", "error");
        return;
    }

    if (!paymentInput) {
        showNotification("Silakan pilih metode pembayaran!", "error");
        return;
    }

    if (name.length < 3 || address.length < 10) {
        showNotification("Periksa kembali nama dan alamat Anda!", "error");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showNotification("Format email tidak valid!", "error");
        return;
    }

    const phonePattern = /^[0-9+\-\s]{8,20}$/;

    if (!phonePattern.test(phone)) {
        showNotification("Nomor telepon tidak valid!", "error");
        return;
    }

    const payment = paymentInput.value;

    const subtotal = calculateSubtotal(cart);

    // Create transaction object
    const order = {

        orderId: generateOrderId(),

        customer: {
            name: name,
            email: email,
            phone: phone,
            address: address
        },

        items: cart.map(item => ({ ...item })),

        subtotal: subtotal,

        shipping: SHIPPING_COST,

        total: subtotal + SHIPPING_COST,

        payment: payment,

        date: new Date().toISOString(),

        status: "Processing"

    };

    // Get existing transaction history
    const orders = getOrders();

    // Save new transaction
    orders.unshift(order);

    if (!saveStorage("threadsOrders", orders)) {
        showNotification("Pesanan gagal disimpan. Silakan coba lagi!", "error");
        return;
    }

    // Clear cart after successful order creation
    saveStorage("threadsCart", []);

    // Update navigation counter
    updateCartCount();

    // Store notification for receipt page
    sessionStorage.setItem(
        "threadsNotice",
        "Checkout berhasil! Pesanan kamu telah dibuat."
    );

    // Redirect to digital receipt
    window.location.href =
        "receipt.html?id=" + encodeURIComponent(order.orderId);
}


/* ==========================================
   18. DISPLAY ORDER HISTORY
========================================== */

function renderOrderHistory() {

    const container = document.getElementById("orderHistory");

    if (!container) return;

    const orders = getOrders();

    if (orders.length === 0) {

        container.innerHTML = `
            <div class="empty-state">

                <h3>No Orders Yet</h3>

                <p>
                    Your purchase history will appear here.
                </p>

                <a href="products.html" class="btn btn-dark">
                    Start Shopping
                </a>

            </div>
        `;

        return;
    }

    container.innerHTML = orders.map(order => {

        const customerName = order.customer?.name || "Customer";

        const orderDate = new Date(order.date).toLocaleString("id-ID");

        return `
            <article class="order-card">

                <div class="order-header">

                    <div>
                        <h3>${escapeHTML(order.orderId)}</h3>

                        <p>${escapeHTML(orderDate)}</p>

                        <p>Customer: ${escapeHTML(customerName)}</p>
                    </div>

                    <span class="order-status">
                        ${escapeHTML(order.status)}
                    </span>

                </div>

                <div class="order-products">

                    ${order.items.map(item => `
                        <p>
                            ${escapeHTML(item.name)}
                            (${escapeHTML(item.size)})
                            × ${item.quantity}
                        </p>
                    `).join("")}

                </div>

                <div class="order-details">

                    <div>
                        <p>Payment Method</p>
                        <strong>${escapeHTML(order.payment)}</strong>
                    </div>

                    <div>
                        <p>Total Payment</p>
                        <strong>${formatRupiah(order.total)}</strong>
                    </div>

                </div>

                <div class="order-actions">

                    <a
                        href="receipt.html?id=${encodeURIComponent(order.orderId)}"
                        class="btn btn-dark"
                    >
                        View Receipt ↗
                    </a>

                </div>

            </article>
        `;

    }).join("");
}


/* ==========================================
   19. DISPLAY DIGITAL RECEIPT
========================================== */

function renderDigitalReceipt() {

    const receiptContent = document.getElementById("receiptContent");

    if (!receiptContent) return;

    const params = new URLSearchParams(window.location.search);

    const orderId = params.get("id");

    if (!orderId) {
        showReceiptError();
        return;
    }

    const orders = getOrders();

    const order = orders.find(item => item.orderId === orderId);

    if (!order) {
        showReceiptError();
        return;
    }

    // Customer information
    const receiptFields = {
        receiptOrderId: order.orderId,
        receiptDate: new Date(order.date).toLocaleString("id-ID"),
        receiptPayment: order.payment,
        receiptStatus: order.status,
        receiptCustomerName: order.customer?.name || "-",
        receiptEmail: order.customer?.email || "-",
        receiptPhone: order.customer?.phone || "-",
        receiptAddress: order.customer?.address || "-"
    };

    Object.entries(receiptFields).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value;
        }

    });

    // Product details
    const itemsContainer = document.getElementById("receiptItems");

    if (itemsContainer) {

        itemsContainer.innerHTML = order.items.map(item => `

            <tr>

                <td>${escapeHTML(item.name)}</td>

                <td>${escapeHTML(item.size)}</td>

                <td>${item.quantity}</td>

                <td>${formatRupiah(item.price)}</td>

                <td>
                    ${formatRupiah(item.price * item.quantity)}
                </td>

            </tr>

        `).join("");

    }

    // Payment calculation
    const subtotalElement = document.getElementById("receiptSubtotal");
    const shippingElement = document.getElementById("receiptShipping");
    const totalElement = document.getElementById("receiptTotal");

    if (subtotalElement) {
        subtotalElement.textContent = formatRupiah(order.subtotal);
    }

    if (shippingElement) {
        shippingElement.textContent = formatRupiah(order.shipping);
    }

    if (totalElement) {
        totalElement.textContent = formatRupiah(order.total);
    }

    document.title = `Receipt ${order.orderId} | THREADS.`;
}


/* ==========================================
   20. RECEIPT ERROR
========================================== */

function showReceiptError() {

    const receiptContent = document.getElementById("receiptContent");

    if (!receiptContent) return;

    receiptContent.innerHTML = `
        <div class="empty-state">

            <h3>Receipt Not Found</h3>

            <p>
                The requested transaction could not be found.
                Please check your order history.
            </p>

            <a href="history.html" class="btn btn-dark">
                Back to My Orders
            </a>

        </div>
    `;

    const success = document.querySelector(".receipt-success");

    if (success) {
        success.style.display = "none";
    }

    const actions = document.querySelector(".receipt-actions");

    if (actions) {
        actions.style.display = "none";
    }

    document.title = "Receipt Not Found | THREADS.";
}


/* ==========================================
   21. PRINT RECEIPT / SAVE PDF
========================================== */

function setupReceiptPrint() {

    const printButton = document.getElementById("printReceipt");

    if (!printButton) return;

    printButton.addEventListener("click", function() {
        window.print();
    });
}


/* ==========================================
   22. MOBILE NAVIGATION
========================================== */

function setupNavigation() {

    const toggle = document.getElementById("menuToggle");

    const menu = document.getElementById("navMenu");

    if (!toggle || !menu) return;

    toggle.addEventListener("click", function() {
        menu.classList.toggle("show");
    });
}


/* ==========================================
   23. CATEGORY FILTER & SEARCH SETUP
========================================== */

function setupProductFilters() {

    const productList = document.getElementById("productList");

    if (!productList) return;

    // Read category from URL
    const params = new URLSearchParams(window.location.search);

    const category = params.get("category");

    if (["Men", "Women", "Accessories"].includes(category)) {

        activeCategory = category;

        document.querySelectorAll(".filter-btn").forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.category === category
            );

        });

    }

    renderProducts();

    // Category filter
    document.querySelectorAll(".filter-btn").forEach(button => {

        button.addEventListener("click", function() {

            activeCategory = this.dataset.category;

            document.querySelectorAll(".filter-btn").forEach(btn => {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            renderProducts();

        });

    });

    // Price sorting
    const sortSelect = document.getElementById("sortSelect");

    if (sortSelect) {
        sortSelect.addEventListener("change", renderProducts);
    }

    // jQuery product search
    if (window.jQuery && document.getElementById("searchInput")) {

        $("#searchInput").on("input", function() {

            searchKeyword = $(this).val().toLowerCase().trim();

            renderProducts();

        });

    }

}


/* ==========================================
   24. ADD PRODUCT EVENT
========================================== */

function setupAddToCart() {

    document.addEventListener("click", function(event) {

        const button = event.target.closest(".add-btn");

        if (!button) return;

        const productId = Number(button.dataset.id);

        const sizeSelect = document.getElementById(`size-${productId}`);

        if (!sizeSelect) {
            showNotification("Silakan pilih ukuran produk!", "error");
            return;
        }

        addToCart(productId, sizeSelect.value);

    });

}


/* ==========================================
   25. CART EVENT
========================================== */

function setupCartEvents() {

    const cartContainer = document.getElementById("cartItems");

    if (!cartContainer) return;

    cartContainer.addEventListener("click", function(event) {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;

        const productId = Number(button.dataset.id);

        const size = button.dataset.size;

        updateCartItem(productId, size, action);

    });

}


/* ==========================================
   26. CHECKOUT EVENT
========================================== */

function setupCheckout() {

    const checkoutForm = document.getElementById("checkoutForm");

    if (!checkoutForm) return;

    checkoutForm.addEventListener("submit", processCheckout);

}


/* ==========================================
   27. SHOW CHECKOUT NOTIFICATION
========================================== */

function showPendingNotification() {

    const notification = sessionStorage.getItem("threadsNotice");

    if (!notification) return;

    sessionStorage.removeItem("threadsNotice");

    showNotification(notification, "success");

}


/* ==========================================
   28. INITIALIZE APPLICATION
========================================== */

document.addEventListener("DOMContentLoaded", function() {

    // Mobile navigation
    setupNavigation();

    // Cart counter
    updateCartCount();

    // Pending notification from previous page
    showPendingNotification();

    // Homepage
    renderFeaturedProducts();

    // Product catalog
    setupProductFilters();

    // Add product to cart
    setupAddToCart();

    // Shopping cart
    renderCart();

    setupCartEvents();

    // Checkout
    renderCheckout();

    setupCheckout();

    // Order history
    renderOrderHistory();

    // Digital receipt
    renderDigitalReceipt();

    setupReceiptPrint();

});
