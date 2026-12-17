export function formatPrice(amount) {
    return "GH₵ " + Number(amount).toFixed(2);
}


export function basketTotal(basket) {
    return basket.reduce(
        (sum, line) => sum + (line.fabric.price * line.yards),
        0
    );
}


export function filterFabric(list, text) {
    const searchText = text.trim().toLowerCase();

    if (searchText === "") {
        return list;
    }

    return list.filter((fabric) =>
        fabric.name.toLowerCase().includes(searchText)
    );
}

