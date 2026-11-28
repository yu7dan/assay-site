import { Footer } from "@/components/footer";
import { Hero } from "@/components/hero";
import { DeveloperStage } from "@/components/developer-stage";
import { Navigation } from "@/components/navigation";
import { Evidence } from "@/components/evidence";
import { Status } from "@/components/status";

export default function Home() {
  return (
    <main>
      <Navigation />
      <Hero />
      <DeveloperStage />
      <Evidence />
      <Status />
      <Footer />
    </main>
  );
}
