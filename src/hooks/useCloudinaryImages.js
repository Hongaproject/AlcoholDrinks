const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;

// Cloudinary 이미지 ID를 주소로 변환
export default function useCloudinaryImages(publicIds) {
    return {
        imageSrc: publicIds.map(
            (id) =>
                `https://res.cloudinary.com/${cloudName}/image/upload/${id}`,
        ),
        loading: false,
        error: null,
    };
}
