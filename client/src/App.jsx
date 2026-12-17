import { useEffect, useState } from "react";
import { formatPrice, basketTotal, filterFabric } from "./utils";

export function FabricCard({ fabric, onAdd, onDelete }) {
    const isSoldOut = ["sold out", "out of stock", "out_of_stock"].includes(
        fabric.status?.toLowerCase().trim()
    );
    return (
        <li className="rounded-lg p-5 shadow-md bg-white">
            <h3 className="text-lg font-bold">{fabric.name}</h3>

            <p>{formatPrice(fabric.price)}</p>
            <span>{fabric.status}</span>

            {isSoldOut && (
                <span className="ml-2 rounded bg-red-100 px-2 py-1 text-sm text-red-700">
                    Sold out
                </span>
            )}

            <div className="mt-4 flex gap-2">
                <button
                    onClick={() => onAdd(fabric)}
                    disabled={isSoldOut}
                    className="rounded bg-blue-600 px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Add to basket
                </button>

                <button
                    aria-label={"Delete " + fabric.name}
                    onClick={() => onDelete(fabric)}
                    className="rounded bg-red-600 px-3 py-2 text-white"
                >
                    ✕
                </button>
            </div>
        </li>
    );
}

export default function App({ api }) {
    const [fabric, setFabric] = useState([]);
    const [basket, setBasket] = useState([]);
    const [search, setSearch] = useState("");
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Load fabrics when the app starts
    useEffect(() => {
        async function load() {
            setLoading(true);
            setError("");

            try {
                const data = await api.getFabric();
                setFabric(data);
            } catch (err) {
                setError("Could not load fabrics");
            } finally {
                setLoading(false);
            }
        }

        load();
    }, [api]);

    // Add one yard to the basket
    function addToBasket(item) {
        setBasket((currentBasket) => {
            const existing = currentBasket.find(
                (line) => line.fabric._id === item._id
            );

            if (existing) {
                return currentBasket.map((line) =>
                    line.fabric._id === item._id
                        ? { ...line, yards: line.yards + 1 }
                        : line
                );
            }

            return [...currentBasket, { fabric: item, yards: 1 }];
        });
    }

    // Add a new fabric
    async function addFabric(event) {
        event.preventDefault();

        const trimmedName = name.trim();

        if (!trimmedName) {
            return;
        }

        try {
            const created = await api.addFabric({
                name: trimmedName,
                price: Number(price),
            });

            setFabric((currentFabric) => [created, ...currentFabric]);

            // Clear the form
            setName("");
            setPrice("");
            setError("");
        } catch (err) {
            setError("Could not add fabric");
        }
    }

    // Delete a fabric from the list and basket
    async function deleteFabric(item) {
        try {
            await api.removeFabric(item._id);

            setFabric((currentFabric) =>
                currentFabric.filter((f) => f._id !== item._id)
            );

            setBasket((currentBasket) =>
                currentBasket.filter(
                    (line) => line.fabric._id !== item._id
                )
            );

            setError("");
        } catch (err) {
            setError("Could not delete fabric");
        }
    }

    const visible = filterFabric(fabric, search);

    return (
        <div className="p-6">
            <h1 className="mb-6 text-2xl font-bold">
                Kumasi Fabric Market
            </h1>

            {/* Add fabric form */}
            <form onSubmit={addFabric} className="mb-6 space-y-3">
                <div>
                    <label htmlFor="fabric-name">Fabric name</label>
                    <input
                        id="fabric-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="block w-full rounded border p-2"
                    />
                </div>

                <div>
                    <label htmlFor="fabric-price">Price</label>
                    <input
                        id="fabric-price"
                        type="number"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="block w-full rounded border p-2"
                    />
                </div>

                <button
                    type="submit"
                    className="rounded bg-green-600 px-4 py-2 text-white"
                >
                    Add fabric
                </button>
            </form>

            {/* Search */}
            <div className="mb-6">
                <label htmlFor="search">Search fabrics</label>
                <input
                    id="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="block w-full rounded border p-2"
                />
            </div>

            {/* Loading and error messages */}
            {loading && <p>Loading...</p>}

            {error && (
                <p role="alert" className="mb-4 text-red-600">
                    {error}
                </p>
            )}

            {/* Fabric grid */}
            {!loading && (
                <ul
                    id="fabric"
                    className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                    {visible.map((item) => (
                        <FabricCard
                            key={item._id}
                            fabric={item}
                            onAdd={addToBasket}
                            onDelete={deleteFabric}
                        />
                    ))}
                </ul>
            )}

            {!loading && search.trim() && visible.length === 0 && (
                <p>No fabrics match your search.</p>
            )}

            {/* Basket */}
            <section id="basket" className="mt-10">
                <h2 className="mb-4 text-xl font-bold">Your basket</h2>

                {basket.length === 0 ? (
                    <p>Your basket is empty.</p>
                ) : (
                    <ul>
                        {basket.map((line) => (
                            <li key={line.fabric._id}>
                                {line.fabric.name} x {line.yards} yd
                            </li>
                        ))}
                    </ul>
                )}

                <p className="mt-4 font-bold">
                    Total: {formatPrice(basketTotal(basket))}
                </p>

                <button
                    onClick={() => setBasket([])}
                    className="mt-3 rounded bg-gray-700 px-4 py-2 text-white"
                >
                    Clear basket
                </button>
            </section>
        </div>
    );
}
