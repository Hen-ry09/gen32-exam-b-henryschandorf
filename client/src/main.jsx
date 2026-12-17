import { createRoot } from "react-dom/client";
import App from "./App";
import { createApi } from "./api";

const API_URL = import.meta.env.VITE_API_URL;

// TODO: the address of the back end must come from the environment (set in Vercel), not be typed here
const api = createApi(API_URL );

createRoot(document.getElementById("root")).render(<App api={api} />);
