import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider as ReduxProvider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Provider as ChakraProvider } from "./components/ui/provider";
import { store } from "./store";
import { onAuthStateChange, getCurrentUser } from "./api/supabaseAuth";
import { setProfile, initializeAuth } from "./store/userSlice";
import App from "./App";
import "./index.css";

// Восстановление сессии при загрузке
store.dispatch(initializeAuth()).unwrap().then((data) => {
  if (data?.user && data?.profile) {
    store.dispatch(
      setProfile({
        name: data.profile.name,
        email: data.profile.email,
        avatar: data.profile.avatar ?? "",
      }),
    );
  }
}).catch(() => {
  // Нет сессии — пользователь не авторизован, ничего делать не нужно
});

// Слушатель изменений аутентификации
onAuthStateChange(async (event, session) => {
  if (event === "SIGNED_OUT" || event === "USER_DELETED") {
    store.dispatch(setProfile(null));
    return;
  }

  if (session?.user) {
    const { profile } = await getCurrentUser();
    if (profile) {
      store.dispatch(
        setProfile({
          name: profile.name,
          email: profile.email,
          avatar: profile.avatar ?? "",
        }),
      );
    }
  }
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ReduxProvider store={store}>
      <ChakraProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ChakraProvider>
    </ReduxProvider>
  </StrictMode>,
);
