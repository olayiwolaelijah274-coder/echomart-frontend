const whatsappButton =
    document.getElementById("whatsappButton");


if (whatsappButton) {

    whatsappButton.addEventListener("click", function () {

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

}