import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTheme } from "@/context/ThemeContext";

const ToastProvider = ({ children }) => {
  const { isDark } = useTheme();

  return (
    <>
      {children}

      <ToastContainer
        position="bottom-center"
        autoClose={1500}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme={isDark ? "dark" : "light"}
      />
    </>
  );
};

export default ToastProvider;
