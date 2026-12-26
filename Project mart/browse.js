const searchInput = document.getElementById("browseSearch");
const categoryButtons = document.querySelectorAll(".browse-category");
const productCards = document.querySelectorAll(".browse-product-card");
const productGrid = document.getElementById("browseProductGrid");
const productCount = document.getElementById("productCount");
const noResults = document.getElementById("noResults");
const sortProducts = document.getElementById("sortProducts");

let selectedCategory = "All";


function updateProducts() {

    const searchTerm = searchInput.value.toLowerCase().trim();

    let visibleProducts = [];


    productCards.forEach(function(card) {

        const productName =
            card.dataset.name.toLowerCase();

        const productCategory =
            card.dataset.category;


        const matchesSearch =
            productName.includes(searchTerm);

        const matchesCategory =
            selectedCategory === "All" ||
            productCategory === selectedCategory;


        if (matchesSearch && matchesCategory) {

            card.style.display = "block";

            visibleProducts.push(card);

        } else {

            card.style.display = "none";

        }

    });


    productCount.textContent =
        visibleProducts.length +
        (visibleProducts.length === 1
            ? " product available"
            : " products available");


    if (visibleProducts.length === 0) {

        noResults.style.display = "block";

    } else {

        noResults.style.display = "none";

    }

}


searchInput.addEventListener("input", function() {

    updateProducts();

});


categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        categoryButtons.forEach(function(item) {

            item.classList.remove("active");

        });


        this.classList.add("active");


        selectedCategory =
            this.dataset.category;


        updateProducts();

    });

});


sortProducts.addEventListener("change", function() {

    const cards = Array.from(productCards);

    const sortType = this.value;


    if (sortType === "low") {

        cards.sort(function(a, b) {

            return Number(a.dataset.price) -
                   Number(b.dataset.price);

        });

    }


    if (sortType === "high") {

        cards.sort(function(a, b) {

            return Number(b.dataset.price) -
                   Number(a.dataset.price);

        });

    }


    if (sortType === "newest") {

        cards.reverse();

    }


    cards.forEach(function(card) {

        productGrid.appendChild(card);

    });


    updateProducts();

});


/*
    WHATSAPP CONTACT

    Reason:
    EchoMart uses WhatsApp instead of an internal
    chat system at this stage.
*/

const contactButtons =
    document.querySelectorAll(
        ".browse-contact-button"
    );


contactButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        const phone =
            this.dataset.phone;

        const message =
            "Hello, I found your product on EchoMart. I am interested in buying it.";

        const whatsappUrl =
            "https://wa.me/" +
            phone +
            "?text=" +
            encodeURIComponent(message);

        window.open(
            whatsappUrl,
            "_blank"
        );

    });

});


updateProducts();