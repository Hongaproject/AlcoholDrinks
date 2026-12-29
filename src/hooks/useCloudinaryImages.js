const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;

// Cloudinary 이미지 ID를 크기를 줄이고 압축한 주소로 변환
export default function useCloudinaryImages(publicIds) {
    return {
        imageSrc: publicIds.map(
            (id) =>
                `https://res.cloudinary.com/${cloudName}/image/upload/c_limit,w_1200/f_auto,q_auto/${id}`,
        ),
        loading: false,
        error: null,
    };
}
