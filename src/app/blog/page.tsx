import { permanentRedirect } from "next/navigation";

export default function LegacyBlogRedirect() {
  permanentRedirect("/insights");
}
