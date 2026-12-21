import type { Metadata } from "next";

const siteName = "زنبیل";

export function createPageMetadata(
  title: string,
  description: string,
): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName,
      locale: "fa_IR",
      type: "website",
      images: [
        {
          url: "/images/image.JPG",
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}
