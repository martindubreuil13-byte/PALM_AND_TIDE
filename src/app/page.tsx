import { EnquiryProvider } from "@/components/enquiry/Enquiry";
import { FloatingCta } from "@/components/FloatingCta";
import { Header } from "@/components/Header";
import { Closing } from "@/components/sections/Closing";
import { Experiences } from "@/components/sections/Experiences";
import { Hero } from "@/components/sections/Hero";
import { Impressions } from "@/components/sections/Impressions";
import { Island } from "@/components/sections/Island";
import { Rooms } from "@/components/sections/Rooms";
import { Story } from "@/components/sections/Story";

export default function Home() {
  return (
    <EnquiryProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Story />
        <Rooms />
        <Experiences />
        <Island />
        <Impressions />
      </main>
      <Closing />
      <FloatingCta />
    </EnquiryProvider>
  );
}
