
export function createApi(baseUrl) {

    async function request(path, options = {}) {
        const response = await fetch(baseUrl + path, options);

        
        if (response.status === 204) {
            return null;
        }

        
        const data = await response.json();

        
        if (!response.ok) {
            throw new Error(data.error || "Something went wrong");
        }

        return data;
    }

    return {
        
        getFabric: () => request("/api/fabrics"),

        
        addFabric: (data) =>
            request("/api/fabrics", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            }),

        
        removeFabric: (id) =>
            request("/api/fabrics/" + id, {
                method: "DELETE",
            }),
    };
}
