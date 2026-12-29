import { RouterProvider, createBrowserRouter } from "react-router-dom";
import Section from "./Section/Section";
import Layout from "./Layout/Layout";
import Story from "./Story/Story";
import Company from "./Company/Company";
import DrinksDetail from "./Brand/details/DrinksDetail";
import Guide from "./Guide/Guide";
import BrandList from "./Brand/BrandList";
import Login from "./auth/Login";
import SignUp from "./auth/SignUp";
import KakaoCallback from "./auth/KakaoCallback";
import Nickname from "./auth/Nickname";
import Withdraw, { WithdrawDone } from "./auth/Withdraw";
import Profile from "./auth/Profile";
import ServiceMail from "./Section/mail/ServiceMail";
import Error404 from "./NotFound/Error404";

function App() {
    const router = createBrowserRouter([
        {
            path: "/",
            element: <Layout />,
            children: [
                {
                    path: "",
                    element: <Section />,
                },
                {
                    path: "/story",
                    element: <Story category="soju" />,
                },
                {
                    path: "/story/soju",
                    element: <Story category="soju" />,
                },
                {
                    path: "/story/beer",
                    element: <Story category="beer" />,
                },
                {
                    path: "/story/makgeolli",
                    element: <Story category="makgeolli" />,
                },
                {
                    path: "/story/liquor",
                    element: <Story category="liquor" />,
                },
                {
                    path: "/brand/all",
                    element: <BrandList category="all" />,
                },
                {
                    path: "/brand/soju",
                    element: <BrandList category="soju" />,
                },
                {
                    path: "/brand/beer",
                    element: <BrandList category="beer" />,
                },
                {
                    path: "/brand/liquor",
                    element: <BrandList category="liquor" />,
                },
                {
                    path: "/brand/makgeolli",
                    element: <BrandList category="makgeolli" />,
                },
                {
                    path: "/brand/new",
                    element: <BrandList category="new" />,
                },
                {
                    path: "/brand/detail/:category/:id",
                    element: <DrinksDetail />,
                },
                {
                    path: "/company",
                    element: <Company />,
                },
                {
                    path: "/guide",
                    element: <Guide category="all" />,
                },
                {
                    path: "/guide/soju",
                    element: <Guide category="soju" />,
                },
                {
                    path: "/guide/beer",
                    element: <Guide category="beer" />,
                },
                {
                    path: "/guide/makgeolli",
                    element: <Guide category="makgeolli" />,
                },
                {
                    path: "/guide/liquor",
                    element: <Guide category="liquor" />,
                },
                {
                    path: "/login",
                    element: <Login />,
                },
                {
                    path: "/login/kakao",
                    element: <KakaoCallback />,
                },
                {
                    path: "/nickname",
                    element: <Nickname />,
                },
                {
                    path: "/withdraw",
                    element: <Withdraw />,
                },
                {
                    path: "/withdraw/done",
                    element: <WithdrawDone />,
                },
                {
                    path: "/signup",
                    element: <SignUp />,
                },
                {
                    path: "/profile",
                    element: <Profile />,
                },
                {
                    path: "/mail",
                    element: <ServiceMail />,
                },
            ],
        },
        {
            path: "/*",
            element: <Error404 />,
        },
    ]);

    return (
        <div style={{ overflowX: "hidden" }}>
            <RouterProvider router={router} />
        </div>
    );
}

export default App;
