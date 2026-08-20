import { ImageKitProvider } from "@imagekit/next";
import { IMAGEKIT_URL_ENDPOINT } from "@/lib/imagekit-config";

export function ImageKitProviderWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ImageKitProvider urlEndpoint={IMAGEKIT_URL_ENDPOINT}>
      {children}
    </ImageKitProvider>
  );
}
