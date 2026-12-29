const BASE = "https://res.cloudinary.com/";

// 이미지 변환 사용량을 아끼기 위해 크기는 480(목록)과 1200(크게 보기)만 사용
// Cloudinary 원본 주소에 여백 제거·크기 조절·자동 압축 옵션을 추가
export function bottleImage(url, height = 480) {
    if (typeof url !== "string" || !url.startsWith(BASE)) return url;
    return url.replace(
        "/image/upload/",
        `/image/upload/e_trim:12/c_limit,h_${height}/f_auto,q_auto/`,
    );
}

// 이미지를 불러오지 못했을 때 한 번만 대체 이미지로 변경
export function showFallbackImage(e) {
    e.currentTarget.onerror = null;
    if (!e.currentTarget.src.endsWith("/img/imgnone.png")) {
        e.currentTarget.src = "/img/imgnone.png";
    }
}
