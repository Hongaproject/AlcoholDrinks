import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import pages from "./pages.json";

export const SITE = "https://korea-alcohol-drinks.vercel.app";

const setTag = (selector, tag, attributes) => {
    let element = document.head.querySelector(selector);
    if (!element) {
        element = document.createElement(tag);
        document.head.append(element);
    }
    Object.entries(attributes).forEach(([key, value]) =>
        element.setAttribute(key, value),
    );
};

// 화면을 옮길 때마다 브라우저 제목과 검색용 정보를 바꿈
export function useSeo({ title, description, canonical, noindex } = {}) {
    useEffect(() => {
        if (!title) return;
        document.title = title;
        if (description) {
            setTag('meta[name="description"]', "meta", {
                name: "description",
                content: description,
            });
        }
        if (canonical) {
            setTag('link[rel="canonical"]', "link", {
                rel: "canonical",
                href: SITE + canonical,
            });
        }
        setTag('meta[name="robots"]', "meta", {
            name: "robots",
            content: noindex ? "noindex" : "index, follow",
        });
    }, [title, description, canonical, noindex]);
}

// 주소가 정해진 화면은 pages.json의 내용을 사용
export function RouteSeo() {
    const { pathname } = useLocation();
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = pages[path];
    useSeo(page && { ...page, canonical: page.canonical || path });
    return null;
}
