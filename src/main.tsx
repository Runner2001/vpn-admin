// import { StrictMode } from "react";
// import { createRoot } from "react-dom/client";
// import App from "./App.tsx";
// import App1 from "./App1.tsx";

// createRoot(document.getElementById("root")!).render(
//   <StrictMode>
//     {/* <App /> */}
//     <App1 />
//   </StrictMode>,
// );

import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import App1 from "./App1.tsx";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);
