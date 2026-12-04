import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { routes } from "./routes";
import "./App.css";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { LandingContentProvider } from "./context/LandingContentContext";
import ToastProvider from "./components/common/ToastProvider";

const router = createBrowserRouter(routes);

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <LandingContentProvider>
            <RouterProvider router={router} />
          </LandingContentProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
