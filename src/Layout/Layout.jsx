import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";
import { RouteSeo } from "../seo/useSeo";

export default function Layout() {
    return (
        <div>
            <ScrollToTop />
            <RouteSeo />
            <Header />
            <Outlet />
            <Footer />
        </div>
    );
}
