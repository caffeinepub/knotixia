import { useMetaTags } from "../hooks/useMetaTags";

interface SeoHeadProps {
  title?: string;
  description?: string;
  ogImage?: string;
  canonicalPath?: string;
  noindex?: boolean;
  ogType?: "website" | "article";
  publishedTime?: string;
  author?: string;
  keywords?: string;
  jsonLd?: object | object[];
}

export default function SeoHead(props: SeoHeadProps) {
  useMetaTags(props);
  return null;
}
