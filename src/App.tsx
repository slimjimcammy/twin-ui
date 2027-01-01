import AppShell from "./AppShell";
import NotFound from "./pages/404/404";
import ForYou from "./pages/ForYou";
import ViewTransition from "./pages/view-transition/ViewTransition";
import ThemeProvider from "./theme/ThemeProvider";
import { defaultTheme } from "./theme/utils/defaultTheme";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Record from "./pages/Record";
import Login from "./pages/login";
import Privacy from "./pages/Privacy";
import Following from "./pages/Following";
import Profile from "./pages/profile/Profile";
import TestVisualizer from "./pages/TestVisualizer";
import TestPost from "./pages/TestPost";
import { AuthProvider } from "./components/app/Auth/AuthContext";
export default function App() {
  return (
    <AuthProvider>
    <ThemeProvider theme={defaultTheme}>
        <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<ForYou />} />
            <Route path="/record" element={<Record />} />
            <Route path="/login" element={<Login />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/for-you" element={<ForYou />}/>
            <Route path="/following" element={<Following />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/test-visualizer" element={<TestVisualizer />} />
            <Route path="/test-post" element={<TestPost />} />
            <Route path="/posts/demo" element={<TestPost key="site" site />} />
            <Route path="/posts/:post_id" element={<ViewTransition/>}/>
            <Route path="/profile/:userID" element={<Profile />} />
          </Routes>
           </AppShell>
        </BrowserRouter>
     
    </ThemeProvider>
    </AuthProvider>
  );
}
